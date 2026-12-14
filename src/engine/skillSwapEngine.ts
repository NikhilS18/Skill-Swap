import {
  ActionResult,
  AuditReport,
  Booking,
  LedgerTransaction,
  Member,
  RatingReview,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';
import { INITIAL_MEMBER_CREDITS } from './seedData';

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${rand}`;
}

export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const sum = state.ledger
    .filter((tx) => tx.memberId === memberId)
    .reduce((acc, tx) => acc + tx.amount, 0);
  return INITIAL_MEMBER_CREDITS + sum;
}

export function getMemberLedgerSum(state: SkillSwapState, memberId: string): number {
  return state.ledger
    .filter((tx) => tx.memberId === memberId)
    .reduce((acc, tx) => acc + tx.amount, 0);
}

export function getOfferRatingStats(
  state: SkillSwapState,
  offerId: string
): { average: number; count: number } {
  const reviews = state.ratings.filter((r) => r.offerId === offerId);
  if (reviews.length === 0) return { average: 0, count: 0 };
  const total = reviews.reduce((acc, r) => acc + r.stars, 0);
  return {
    average: Math.round((total / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}

export function getMentorStats(
  state: SkillSwapState,
  mentorId: string
): { completedCount: number; averageRating: number; reviewCount: number; creditsEarned: number } {
  const completedCount = state.bookings.filter(
    (b) => b.mentorId === mentorId && b.status === 'Completed'
  ).length;
  const reviews = state.ratings.filter((r) => r.mentorId === mentorId);
  const averageRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((a, r) => a + r.stars, 0) / reviews.length) * 10) / 10
      : 0;
  const creditsEarned = state.ledger
    .filter((tx) => tx.memberId === mentorId && tx.type === 'earning')
    .reduce((a, tx) => a + tx.amount, 0);
  return {
    completedCount,
    averageRating,
    reviewCount: reviews.length,
    creditsEarned,
  };
}

export function getOpenFutureSlots(
  state: SkillSwapState,
  offerId: string,
  now: number = Date.now()
): TimeSlot[] {
  return state.slots
    .filter((s) => s.offerId === offerId && !s.isBooked && s.startTime > now)
    .sort((a, b) => a.startTime - b.startTime);
}

export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function calculateRefundPreview(
  creditCost: number,
  slotStartTime: number,
  now: number = Date.now()
): {
  refundAmount: number;
  unrefunded: number;
  isFullRefund: boolean;
  msUntilStart: number;
} {
  const msUntilStart = slotStartTime - now;
  const isFullRefund = msUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund ? creditCost : Math.floor(creditCost / 2);
  const unrefunded = creditCost - refundAmount;
  return { refundAmount, unrefunded, isFullRefund, msUntilStart };
}

export function validateBookingAttempt(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: number = Date.now()
): ActionResult<{ offer: SkillOffer; slot: TimeSlot; learner: Member }> {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, message: 'Active member record not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, message: 'Skill offer not found.' };
  }

  const slot = state.slots.find((s) => s.id === slotId && s.offerId === offerId);
  if (!slot) {
    return { ok: false, message: 'Selected time slot does not exist.' };
  }

  // 5. Self-Booking Block
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      message: 'Self-booking blocked: You cannot book your own skill offer.',
    };
  }

  // 2. Unavailable / Past Slot Block
  if (slot.isBooked || slot.startTime <= now) {
    return {
      ok: false,
      message: 'This slot is no longer available or has already passed.',
    };
  }

  // 1. Insufficient Credits Block
  const learnerBalance = getMemberBalance(state, learnerId);
  if (learnerBalance < offer.creditCost) {
    return {
      ok: false,
      message: `Insufficient credits. You need ${offer.creditCost} credits, but your current balance is ${learnerBalance}.`,
    };
  }

  // 3. 3-Booking Cap Block
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= 3) {
    return {
      ok: false,
      message:
        'Booking limit reached: You can hold a maximum of 3 active bookings at a time.',
    };
  }

  // 4. Time Overlap Block (learner OR mentor active 'Booked' sessions)
  const relevantActiveBookings = state.bookings.filter(
    (b) =>
      b.status === 'Booked' &&
      (b.learnerId === learnerId ||
        b.mentorId === learnerId ||
        b.learnerId === offer.mentorId ||
        b.mentorId === offer.mentorId)
  );
  const conflict = relevantActiveBookings.find((b) =>
    intervalsOverlap(slot.startTime, slot.endTime, b.startTime, b.endTime)
  );
  if (conflict) {
    return {
      ok: false,
      message:
        'Schedule conflict: This overlaps with another active session in your schedule.',
    };
  }

  return {
    ok: true,
    message: 'Booking validated.',
    data: { offer, slot, learner },
  };
}

export function bookSession(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  learningNote: string = '',
  now: number = Date.now()
): { nextState: SkillSwapState; result: ActionResult<Booking> } {
  const check = validateBookingAttempt(state, learnerId, offerId, slotId, now);
  if (!check.ok || !check.data) {
    return { nextState: state, result: { ok: false, message: check.message } };
  }

  const { offer, slot } = check.data;
  const mentor = state.members.find((m) => m.id === offer.mentorId);
  const bookingId = generateId('SS');
  const txId = generateId('TX');

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    endTime: slot.endTime,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: now,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    learningNote: learningNote.trim(),
    ratingId: null,
  };

  const newTx: LedgerTransaction = {
    id: txId,
    memberId: learnerId,
    type: 'booking',
    amount: -offer.creditCost,
    bookingId,
    offerId: offer.id,
    skillTitle: offer.title,
    note: `Booked session with ${mentor?.name ?? 'Mentor'}`,
    timestamp: now,
  };

  const nextSlots = state.slots.map((s) =>
    s.id === slot.id ? { ...s, isBooked: true, bookedByBookingId: bookingId } : s
  );

  const nextState: SkillSwapState = {
    ...state,
    slots: nextSlots,
    bookings: [newBooking, ...state.bookings],
    ledger: [newTx, ...state.ledger],
  };

  return {
    nextState,
    result: {
      ok: true,
      message: `Session booked! ${offer.creditCost} credit${offer.creditCost > 1 ? 's' : ''} held in escrow.`,
      data: newBooking,
    },
  };
}

export function cancelBooking(
  state: SkillSwapState,
  bookingId: string,
  actorMemberId: string,
  now: number = Date.now()
): {
  nextState: SkillSwapState;
  result: ActionResult<{ refundAmount: number; isFullRefund: boolean }>;
} {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { nextState: state, result: { ok: false, message: 'Booking not found.' } };
  }
  if (booking.learnerId !== actorMemberId) {
    return {
      nextState: state,
      result: { ok: false, message: 'Only the learner can cancel this booking.' },
    };
  }
  if (booking.status !== 'Booked') {
    return {
      nextState: state,
      result: {
        ok: false,
        message: `Cannot cancel: session is already ${booking.status}.`,
      },
    };
  }

  const { refundAmount, unrefunded, isFullRefund } = calculateRefundPreview(
    booking.creditCost,
    booking.startTime,
    now
  );

  const txId = generateId('TX');
  const refundTx: LedgerTransaction = {
    id: txId,
    memberId: booking.learnerId,
    type: 'refund',
    amount: refundAmount,
    bookingId: booking.id,
    offerId: booking.offerId,
    skillTitle: booking.skillTitle,
    note: isFullRefund
      ? `100% refund (>=2h before start) for ${booking.id}`
      : `50% rounded-down refund (<2h before start) for ${booking.id}`,
    timestamp: now,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId
      ? {
          ...b,
          status: 'Cancelled' as const,
          cancelledAt: now,
          refundAmount,
        }
      : b
  );

  // Free slot immediately if still in the future
  const nextSlots = state.slots.map((s) =>
    s.id === booking.slotId
      ? {
          ...s,
          isBooked: s.startTime <= now ? true : false,
          bookedByBookingId: s.startTime <= now ? s.bookedByBookingId : null,
        }
      : s
  );

  const nextState: SkillSwapState = {
    ...state,
    slots: nextSlots,
    bookings: nextBookings,
    ledger: [refundTx, ...state.ledger],
    cancellationReserve: state.cancellationReserve + unrefunded,
  };

  return {
    nextState,
    result: {
      ok: true,
      message: isFullRefund
        ? `Cancelled >=2h before start. Full ${refundAmount}-credit refund credited.`
        : `Cancelled <2h before start. 50% rounded-down refund (+${refundAmount} credit${refundAmount === 1 ? '' : 's'}) credited.`,
      data: { refundAmount, isFullRefund },
    },
  };
}

export function completeSession(
  state: SkillSwapState,
  bookingId: string,
  mentorId: string,
  now: number = Date.now()
): { nextState: SkillSwapState; result: ActionResult<Booking> } {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { nextState: state, result: { ok: false, message: 'Booking not found.' } };
  }
  if (booking.mentorId !== mentorId) {
    return {
      nextState: state,
      result: { ok: false, message: 'Only the assigned mentor can complete this session.' },
    };
  }
  if (booking.status !== 'Booked') {
    return {
      nextState: state,
      result: {
        ok: false,
        message: `Cannot complete: session is already ${booking.status}.`,
      },
    };
  }
  if (now <= booking.startTime) {
    return {
      nextState: state,
      result: {
        ok: false,
        message: 'Available after session start time. You cannot mark a future session completed.',
      },
    };
  }

  const learner = state.members.find((m) => m.id === booking.learnerId);
  const earningTx: LedgerTransaction = {
    id: generateId('TX'),
    memberId: booking.mentorId,
    type: 'earning',
    amount: booking.creditCost,
    bookingId: booking.id,
    offerId: booking.offerId,
    skillTitle: booking.skillTitle,
    note: `Completed mentoring session for ${learner?.name ?? 'Learner'}`,
    timestamp: now,
  };

  const completedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === bookingId ? completedBooking : b)),
    ledger: [earningTx, ...state.ledger],
  };

  return {
    nextState,
    result: {
      ok: true,
      message: `Session completed! +${booking.creditCost} credits transferred to your wallet.`,
      data: completedBooking,
    },
  };
}

export function submitRating(
  state: SkillSwapState,
  bookingId: string,
  learnerId: string,
  stars: number,
  comment: string,
  now: number = Date.now()
): { nextState: SkillSwapState; result: ActionResult<RatingReview> } {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { nextState: state, result: { ok: false, message: 'Booking not found.' } };
  }
  if (booking.learnerId !== learnerId) {
    return {
      nextState: state,
      result: { ok: false, message: 'Only the learner can rate this session.' },
    };
  }
  if (booking.status !== 'Completed') {
    return {
      nextState: state,
      result: { ok: false, message: 'You can only rate completed sessions.' },
    };
  }
  if (booking.ratingId !== null || state.ratings.some((r) => r.bookingId === bookingId)) {
    return {
      nextState: state,
      result: { ok: false, message: 'Rating already submitted. Sessions can be rated strictly once.' },
    };
  }
  const cleanStars = Math.round(stars);
  if (cleanStars < 1 || cleanStars > 5) {
    return {
      nextState: state,
      result: { ok: false, message: 'Rating must be between 1 and 5 stars.' },
    };
  }

  const review: RatingReview = {
    id: generateId('REV'),
    bookingId: booking.id,
    offerId: booking.offerId,
    mentorId: booking.mentorId,
    learnerId,
    stars: cleanStars,
    comment: comment.trim(),
    createdAt: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    ratings: [review, ...state.ratings],
    bookings: state.bookings.map((b) =>
      b.id === bookingId ? { ...b, ratingId: review.id } : b
    ),
  };

  return {
    nextState,
    result: {
      ok: true,
      message: `Thanks for rating ${cleanStars}/5 stars! Mentor average updated.`,
      data: review,
    },
  };
}

export function updateBookingNote(
  state: SkillSwapState,
  bookingId: string,
  actorMemberId: string,
  learningNote: string
): { nextState: SkillSwapState; result: ActionResult } {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking || booking.learnerId !== actorMemberId) {
    return { nextState: state, result: { ok: false, message: 'Booking not found.' } };
  }
  return {
    nextState: {
      ...state,
      bookings: state.bookings.map((b) =>
        b.id === bookingId ? { ...b, learningNote: learningNote.trim() } : b
      ),
    },
    result: { ok: true, message: 'Session learning goal saved.' },
  };
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMins: SessionDuration;
  creditCost: number;
  slotStartTimes: number[];
}

export function createSkillOffer(
  state: SkillSwapState,
  input: CreateOfferInput,
  now: number = Date.now()
): { nextState: SkillSwapState; result: ActionResult<SkillOffer> } {
  const title = input.title.trim();
  if (title.length < 3) {
    return {
      nextState: state,
      result: { ok: false, message: 'Offer title must be at least 3 characters.' },
    };
  }

  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return {
      nextState: state,
      result: { ok: false, message: 'Credit cost must be an integer between 1 and 5.' },
    };
  }

  if (input.durationMins !== 30 && input.durationMins !== 60) {
    return {
      nextState: state,
      result: { ok: false, message: 'Duration must be 30 or 60 minutes.' },
    };
  }

  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return {
      nextState: state,
      result: { ok: false, message: 'Add at least 1 valid future time slot within 7 days.' },
    };
  }

  const durationMs = input.durationMins * 60 * 1000;
  const maxAllowed = now + SEVEN_DAYS_MS;

  // Validate each slot: future, within 7 days, non-overlapping with self or existing mentor slots/bookings
  const mentorOffers = state.offers.filter((o) => o.mentorId === input.mentorId).map((o) => o.id);
  const existingMentorSlots = state.slots.filter((s) => mentorOffers.includes(s.offerId));
  const existingMentorBookings = state.bookings.filter(
    (b) =>
      b.status === 'Booked' &&
      (b.mentorId === input.mentorId || b.learnerId === input.mentorId)
  );

  const createdSlots: TimeSlot[] = [];
  const offerId = generateId('OFF');

  const sortedStarts = [...input.slotStartTimes].sort((a, b) => a - b);
  for (let i = 0; i < sortedStarts.length; i++) {
    const start = sortedStarts[i];
    const end = start + durationMs;

    if (start <= now) {
      return {
        nextState: state,
        result: { ok: false, message: 'All time slots must be strictly in the future.' },
      };
    }
    if (start > maxAllowed) {
      return {
        nextState: state,
        result: { ok: false, message: 'Time slots must be within the next 7 days.' },
      };
    }

    // Overlap among newly entered slots
    for (const prev of createdSlots) {
      if (intervalsOverlap(start, end, prev.startTime, prev.endTime)) {
        return {
          nextState: state,
          result: { ok: false, message: 'Your new time slots overlap with each other.' },
        };
      }
    }

    // Overlap against existing mentor slots or booked sessions
    const slotOverlap = existingMentorSlots.find((s) =>
      intervalsOverlap(start, end, s.startTime, s.endTime)
    );
    if (slotOverlap) {
      return {
        nextState: state,
        result: {
          ok: false,
          message: 'A chosen time slot overlaps with one of your existing mentor slots.',
        },
      };
    }

    const bookingOverlap = existingMentorBookings.find((b) =>
      intervalsOverlap(start, end, b.startTime, b.endTime)
    );
    if (bookingOverlap) {
      return {
        nextState: state,
        result: {
          ok: false,
          message: 'A chosen time slot overlaps with an active session in your schedule.',
        },
      };
    }

    createdSlots.push({
      id: generateId('SLOT'),
      offerId,
      startTime: start,
      endTime: end,
      isBooked: false,
      bookedByBookingId: null,
    });
  }

  const newOffer: SkillOffer = {
    id: offerId,
    title,
    description:
      input.description.trim() ||
      `Focused ${input.durationMins}-minute ${input.level.toLowerCase()} peer workshop on ${title}.`,
    mentorId: input.mentorId,
    category: input.category,
    level: input.level,
    durationMins: input.durationMins,
    creditCost: input.creditCost,
    createdAt: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
    slots: [...createdSlots, ...state.slots],
  };

  return {
    nextState,
    result: {
      ok: true,
      message: `Published "${title}" with ${createdSlots.length} open slot${createdSlots.length > 1 ? 's' : ''}.`,
      data: newOffer,
    },
  };
}

export function runIntegrityAudit(state: SkillSwapState): AuditReport {
  const memberRows = state.members.map((m) => {
    const ledgerSum = getMemberLedgerSum(state, m.id);
    const computedBalance = INITIAL_MEMBER_CREDITS + ledgerSum;
    const activeEscrow = state.bookings
      .filter((b) => b.learnerId === m.id && b.status === 'Booked')
      .reduce((acc, b) => acc + b.creditCost, 0);
    return {
      memberId: m.id,
      memberName: m.name,
      initialCredits: INITIAL_MEMBER_CREDITS,
      ledgerSum,
      computedBalance,
      activeEscrow,
      valid: computedBalance >= 0 && computedBalance === INITIAL_MEMBER_CREDITS + ledgerSum,
    };
  });

  const totalInitialCredits = state.members.length * INITIAL_MEMBER_CREDITS;
  const totalWallets = memberRows.reduce((acc, r) => acc + r.computedBalance, 0);
  const totalActiveEscrows = state.bookings
    .filter((b) => b.status === 'Booked')
    .reduce((acc, b) => acc + b.creditCost, 0);
  const drift =
    totalInitialCredits - (totalWallets + totalActiveEscrows + state.cancellationReserve);

  return {
    timestamp: Date.now(),
    totalMembers: state.members.length,
    totalInitialCredits,
    totalWallets,
    totalActiveEscrows,
    cancellationReserve: state.cancellationReserve,
    drift,
    passed: drift === 0 && memberRows.every((r) => r.valid),
    memberRows,
  };
}
