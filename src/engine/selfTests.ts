import { SelfTestResult } from '../types/skillswap';
import { createSeedState } from './seedData';
import {
  bookSession,
  cancelBooking,
  completeSession,
  createSkillOffer,
  getMemberBalance,
  getOfferRatingStats,
  runIntegrityAudit,
  submitRating,
} from './skillSwapEngine';

export function runDryRunSelfTests(): SelfTestResult[] {
  const now = Date.now();
  const base = createSeedState(now);
  const results: SelfTestResult[] = [];

  // 1. Seed Ledger Conservation
  const audit0 = runIntegrityAudit(base);
  results.push({
    id: 'T01',
    name: 'Seeded Ledger Conservation (0.00 drift)',
    passed: audit0.passed && audit0.drift === 0,
    detail: `Initial ${audit0.totalInitialCredits} = Wallets ${audit0.totalWallets} + Escrows ${audit0.totalActiveEscrows} + Reserve ${audit0.cancellationReserve}`,
  });

  // 2. Successful Booking Deduction (Nikhil S books 3-credit React & TypeScript)
  const book1 = bookSession(base, 'm1', 'o1', 's_o1_1', 'Test note', now);
  const nikhilAfterBook = getMemberBalance(book1.nextState, 'm1');
  const ishitaDuringEscrow = getMemberBalance(book1.nextState, 'm5');
  results.push({
    id: 'T02',
    name: 'Booking Deducts Escrow & Pays Mentor 0 at Booking',
    passed: book1.result.ok && nikhilAfterBook === 7 && ishitaDuringEscrow === 10,
    detail: `Nikhil S 10 -> ${nikhilAfterBook}, Ishita remains ${ishitaDuringEscrow} during escrow`,
  });

  // 3. Insufficient Credits Block (Rohan has 4, tries 5-credit ML 101)
  const insuff = bookSession(base, 'm2', 'o15', 's_o15_1', '', now);
  results.push({
    id: 'T03',
    name: 'Block Booking on Insufficient Credits (4 < 5)',
    passed: !insuff.result.ok && insuff.result.message.includes('Insufficient credits'),
    detail: insuff.result.message,
  });

  // 4. 3-Active-Bookings Cap Block (Ananya has 3 booked, tries 4th)
  const cap = bookSession(base, 'm3', 'o1', 's_o1_1', '', now);
  results.push({
    id: 'T04',
    name: 'Block 4th Active Booking (3-Booking Cap)',
    passed: !cap.result.ok && cap.result.message.includes('maximum of 3 active bookings'),
    detail: cap.result.message,
  });

  // 5. Self-Booking Block (Aarav tries his own Calculus Made Easy)
  const selfBook = bookSession(base, 'm1', 'o12', 's_o12_1', '', now);
  results.push({
    id: 'T05',
    name: 'Block Self-Booking on Own Offer',
    passed: !selfBook.result.ok && selfBook.result.message.includes('Self-booking blocked'),
    detail: selfBook.result.message,
  });

  // 6. Overlapping Session Block (Aarav books Graphic Design +3h, then tries Digital Illustration +3h)
  const zoya1 = bookSession(base, 'm1', 'o10', 's_o10_overlap3h', '', now);
  const zoya2 = bookSession(zoya1.nextState, 'm1', 'o16', 's_o16_overlap3h', '', now);
  results.push({
    id: 'T06',
    name: 'Block Overlapping Time Interval Booking',
    passed: zoya1.result.ok && !zoya2.result.ok && zoya2.result.message.includes('Schedule conflict'),
    detail: zoya2.result.message,
  });

  // 7. Back-to-Back Touching Slots Allowed (end === nextStart)
  const HOUR = 60 * 60 * 1000;
  const offerRes = createSkillOffer(
    base,
    {
      mentorId: 'm8',
      title: 'Back to Back Drill',
      description: 'Test touching boundaries',
      category: 'Design',
      level: 'Beginner',
      durationMins: 60,
      creditCost: 1,
      slotStartTimes: [now + 100 * HOUR, now + 101 * HOUR],
    },
    now
  );
  let touchingOk = false;
  if (offerRes.result.ok && offerRes.result.data) {
    const newSlots = offerRes.nextState.slots.filter(
      (s) => s.offerId === offerRes.result.data!.id
    );
    const bA = bookSession(offerRes.nextState, 'm1', offerRes.result.data.id, newSlots[0].id, '', now);
    const bB = bookSession(bA.nextState, 'm1', offerRes.result.data.id, newSlots[1].id, '', now);
    touchingOk = bA.result.ok && bB.result.ok;
  }
  results.push({
    id: 'T07',
    name: 'Allow Back-to-Back Touching Slots (2:00-3:00 & 3:00-4:00)',
    passed: touchingOk,
    detail: touchingOk ? 'Adjacent boundary slots booked cleanly.' : 'Unexpectedly blocked.',
  });

  // 8. Cancel >= 2 Hours Before Start -> 100% Refund + Slot Reopened
  const kabirStart = getMemberBalance(base, 'm4'); // 4
  const cancelFull = cancelBooking(base, 'SS-KAB05H', 'm4', now);
  const kabirAfterFull = getMemberBalance(cancelFull.nextState, 'm4');
  const reopenedSlot = cancelFull.nextState.slots.find((s) => s.id === 's_o6_kabir5h');
  results.push({
    id: 'T08',
    name: 'Cancel >=2h Before Start Gives 100% Refund & Reopens Slot',
    passed:
      cancelFull.result.ok &&
      kabirAfterFull === kabirStart + 3 &&
      reopenedSlot?.isBooked === false,
    detail: `Kabir ${kabirStart} -> ${kabirAfterFull} (+3), slot freed=${String(!reopenedSlot?.isBooked)}`,
  });

  // 9. Cancel < 2 Hours Before Start -> 50% Rounded-Down Refund (3 -> 1)
  const cancelHalf = cancelBooking(cancelFull.nextState, 'SS-KAB55M', 'm4', now);
  const kabirAfterHalf = getMemberBalance(cancelHalf.nextState, 'm4');
  results.push({
    id: 'T09',
    name: 'Cancel <2h Before Start Gives 50% Rounded-Down Refund (3 -> 1)',
    passed:
      cancelHalf.result.ok &&
      kabirAfterHalf === kabirAfterFull + 1 &&
      cancelHalf.nextState.cancellationReserve === 2,
    detail: `Kabir ${kabirAfterFull} -> ${kabirAfterHalf} (+1), Reserve=${cancelHalf.nextState.cancellationReserve}`,
  });

  // 10. Block Mentor Completing Before Start Time
  const compEarly = completeSession(base, 'SS-4H00PY', 'm5', now);
  results.push({
    id: 'T10',
    name: 'Block Mentor Completion Before Session Start Time',
    passed: !compEarly.result.ok && compEarly.result.message.includes('Available after'),
    detail: compEarly.result.message,
  });

  // 11. Allow Mentor Completing After Start Time & Transfer Credits
  const ishitaBefore = getMemberBalance(base, 'm5'); // 10
  const compOk = completeSession(base, 'SS-8M15PG', 'm5', now);
  const ishitaAfter = getMemberBalance(compOk.nextState, 'm5');
  results.push({
    id: 'T11',
    name: 'Mentor Mark Completed After Start Transfers +3 Credits',
    passed: compOk.result.ok && ishitaAfter === ishitaBefore + 3,
    detail: `Ishita ${ishitaBefore} -> ${ishitaAfter} (+3)`,
  });

  // 12. Rate Completed Session Once & Update Average Rating
  const rateOk = submitRating(base, 'SS-HIST03', 'm6', 5, 'Great graphic design drill', now);
  const o10Stats = getOfferRatingStats(rateOk.nextState, 'o10');
  results.push({
    id: 'T12',
    name: 'Rate Completed Session Updates Offer Average Immediately',
    passed: rateOk.result.ok && o10Stats.count === 1 && o10Stats.average === 5,
    detail: `Offer o10 rating=${o10Stats.average} (${o10Stats.count} review)`,
  });

  // 13. Block Duplicate Rating on Already Rated Session
  const rateTwice = submitRating(rateOk.nextState, 'SS-HIST03', 'm6', 1, 'Spam rating', now);
  results.push({
    id: 'T13',
    name: 'Block Rating Same Session Twice',
    passed: !rateTwice.result.ok && rateTwice.result.message.includes('strictly once'),
    detail: rateTwice.result.message,
  });

  // 14. Post-Mutation Conservation Check
  const auditFinal = runIntegrityAudit(cancelHalf.nextState);
  results.push({
    id: 'T14',
    name: 'Post-Mutation System Credit Conservation (0.00 drift)',
    passed: auditFinal.passed && auditFinal.drift === 0,
    detail: `Drift=${auditFinal.drift}, Wallets=${auditFinal.totalWallets}, Escrows=${auditFinal.totalActiveEscrows}, Reserve=${auditFinal.cancellationReserve}`,
  });

  return results;
}
