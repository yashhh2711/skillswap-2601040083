export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillCategory =
  | 'Coding & Tech'
  | 'Design & Creative'
  | 'Music & Audio'
  | 'Languages'
  | 'Academics & Math'
  | 'Career & Productivity';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'booking' | 'refund' | 'earning';

export interface Member {
  id: string;
  name: string;
  tagline: string;
  avatarColor: string;
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  startTime: number;
  endTime: number;
  bookedByBookingId: string | null;
}

export interface OfferRating {
  bookingId: string;
  learnerId: string;
  score: number;
  createdAt: number;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  slots: TimeSlot[];
  ratings: OfferRating[];
  createdAt: number;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  creditCost: number;
  startTime: number;
  endTime: number;
  status: BookingStatus;
  createdAt: number;
  cancelledAt?: number;
  completedAt?: number;
  refundAmount?: number;
  rating?: number;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amount: number;
  createdAt: number;
  bookingId: string;
  skillTitle: string;
  note: string;
}

export interface SkillSwapState {
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  activeMemberId: string;
  nextBookingNumber: number;
  nextOfferNumber: number;
  nextLedgerNumber: number;
}

export type EngineResult<T = object> =
  | ({ ok: true; state: SkillSwapState } & T)
  | { ok: false; error: string };
