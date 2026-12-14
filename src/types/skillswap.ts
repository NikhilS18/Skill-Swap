export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Music'
  | 'Languages'
  | 'Creative'
  | 'Business'
  | 'Academics'
  | 'Strategy';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerTxType = 'booking' | 'refund' | 'earning';

export type AppView =
  | 'home'
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor'
  | 'ranks'
  | 'settings';

export interface Member {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatarInitials: string;
  accentHue: 'red' | 'emerald' | 'slate';
  gamerXp: number;
  arcadeBadges: string[];
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: number; // epoch ms
  endTime: number;   // epoch ms
  isBooked: boolean;
  bookedByBookingId: string | null;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMins: SessionDuration;
  creditCost: number; // integer 1..5
  createdAt: number;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  startTime: number;
  endTime: number;
  creditCost: number;
  status: BookingStatus;
  createdAt: number;
  completedAt: number | null;
  cancelledAt: number | null;
  refundAmount: number | null;
  learningNote: string;
  ratingId: string | null;
}

export interface LedgerTransaction {
  id: string;
  memberId: string;
  type: LedgerTxType;
  amount: number; // signed integer: negative for booking, >=0 for refund/earning
  bookingId: string;
  offerId: string;
  skillTitle: string;
  note: string;
  timestamp: number;
}

export interface RatingReview {
  id: string;
  bookingId: string;
  offerId: string;
  mentorId: string;
  learnerId: string;
  stars: number; // 1..5
  comment: string;
  createdAt: number;
}

export interface SkillSwapState {
  version: number;
  seedTimestamp: number;
  rollNumber: string;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  ledger: LedgerTransaction[];
  ratings: RatingReview[];
  cancellationReserve: number; // tracks unrefunded remainder from <2h cancellations
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

export interface MemberAuditRow {
  memberId: string;
  memberName: string;
  initialCredits: number;
  ledgerSum: number;
  computedBalance: number;
  activeEscrow: number;
  valid: boolean;
}

export interface AuditReport {
  timestamp: number;
  totalMembers: number;
  totalInitialCredits: number;
  totalWallets: number;
  totalActiveEscrows: number;
  cancellationReserve: number;
  drift: number;
  passed: boolean;
  memberRows: MemberAuditRow[];
}

export interface SelfTestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}
