import {
  Booking,
  EngineResult,
  LedgerEntry,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  SessionDuration,
  TimeSlot,
} from '../types';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const MIN_CREDIT_COST = 1;
export const MAX_CREDIT_COST = 5;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const VALID_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
export const VALID_DURATIONS: SessionDuration[] = [30, 60];
export const VALID_CATEGORIES: SkillCategory[] = [
  'Coding & Tech',
  'Design & Creative',
  'Music & Audio',
  'Languages',
  'Academics & Math',
  'Career & Productivity',
];

export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const member = state.members.find((m) => m.id === memberId);
  if (!member) return 0;
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
  return member.startingCredits + ledgerSum;
}

export function getMemberLedger(state: SkillSwapState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getActiveBookingsForLearner(state: SkillSwapState, learnerId: string): Booking[] {
  return state.bookings.filter((b) => b.learnerId === learnerId && b.status === 'Booked');
}

export function getOpenSlots(offer: SkillOffer, now = Date.now()): TimeSlot[] {
  return offer.slots
    .filter((slot) => slot.bookedByBookingId === null && slot.startTime > now)
    .slice()
    .sort((a, b) => a.startTime - b.startTime);
}

export function getOpenSlotsCount(offer: SkillOffer, now = Date.now()): number {
  return getOpenSlots(offer, now).length;
}

export function getOfferAverageRating(offer: SkillOffer): { average: number; count: number } {
  if (offer.ratings.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = offer.ratings.reduce((acc, r) => acc + r.score, 0);
  return {
    average: Math.round((sum / offer.ratings.length) * 10) / 10,
    count: offer.ratings.length,
  };
}

export function slotsOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function setActiveMember(state: SkillSwapState, memberId: string): EngineResult {
  const exists = state.members.some((m) => m.id === memberId);
  if (!exists) {
    return { ok: false, error: 'Selected demo member does not exist.' };
  }
  return {
    ok: true,
    state: {
      ...state,
      activeMemberId: memberId,
    },
  };
}

export function bookSession(
  state: SkillSwapState,
  params: { learnerId: string; offerId: string; slotId: string },
  now = Date.now(),
): EngineResult<{ booking: Booking }> {
  const { learnerId, offerId, slotId } = params;

  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, error: 'Learner account not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }

  // Rule 5: No self-booking
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      error: 'Self-booking is not allowed. You cannot book your own skill offer.',
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found.' };
  }

  // Rule 2: Slot already taken or in the past
  if (slot.bookedByBookingId !== null) {
    return {
      ok: false,
      error: 'Slot unavailable: this time slot is already booked by another learner.',
    };
  }
  if (slot.startTime <= now) {
    return {
      ok: false,
      error: 'Slot unavailable: cannot book a time slot in the past.',
    };
  }

  // Rule 1: Enough credits
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Not enough credits: you have ${balance} credit${balance === 1 ? '' : 's'}, but this session costs ${offer.creditCost}.`,
    };
  }

  // Rule 3: Max 3 active bookings per learner
  const activeBookings = getActiveBookingsForLearner(state, learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Booking limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel one before booking another.`,
    };
  }

  // Rule 4: No overlapping bookings for the learner
  const overlapping = activeBookings.find((b) =>
    slotsOverlap(b.startTime, b.endTime, slot.startTime, slot.endTime),
  );
  if (overlapping) {
    return {
      ok: false,
      error: `Time conflict: this slot overlaps with your existing booking ${overlapping.id} (${overlapping.skillTitle}).`,
    };
  }

  const bookingId = `BK-${state.nextBookingNumber}`;
  const ledgerId = `TX-${state.nextLedgerNumber}`;

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    creditCost: offer.creditCost,
    startTime: slot.startTime,
    endTime: slot.endTime,
    status: 'Booked',
    createdAt: now,
  };

  const newLedgerEntry: LedgerEntry = {
    id: ledgerId,
    memberId: learnerId,
    type: 'booking',
    amount: -offer.creditCost,
    createdAt: now,
    bookingId,
    skillTitle: offer.title,
    note: `Booked session with ${state.members.find((m) => m.id === offer.mentorId)?.name ?? 'Mentor'}`,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== slot.id ? s : { ...s, bookedByBookingId: bookingId },
          ),
        },
  );

  return {
    ok: true,
    booking: newBooking,
    state: {
      ...state,
      offers: nextOffers,
      bookings: [newBooking, ...state.bookings],
      ledger: [newLedgerEntry, ...state.ledger],
      nextBookingNumber: state.nextBookingNumber + 1,
      nextLedgerNumber: state.nextLedgerNumber + 1,
    },
  };
}

export function cancelBooking(
  state: SkillSwapState,
  params: { bookingId: string; actorId: string },
  now = Date.now(),
): EngineResult<{ refundAmount: number; isFullRefund: boolean }> {
  const { bookingId, actorId } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner who made this booking can cancel it.' };
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'Completed sessions cannot be cancelled.' };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'This session has already been cancelled.' };
  }

  const msUntilStart = booking.startTime - now;
  const isFullRefund = msUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost / 2);

  const ledgerId = `TX-${state.nextLedgerNumber}`;
  const refundEntry: LedgerEntry = {
    id: ledgerId,
    memberId: booking.learnerId,
    type: 'refund',
    amount: refundAmount,
    createdAt: now,
    bookingId: booking.id,
    skillTitle: booking.skillTitle,
    note: isFullRefund
      ? 'Full refund (cancelled at least 2 hours before start)'
      : `50% refund rounded down (cancelled within 2 hours of start)`,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id !== booking.id
      ? b
      : {
          ...b,
          status: 'Cancelled' as const,
          cancelledAt: now,
          refundAmount,
        },
  );

  // Free the slot so another learner can book it
  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== booking.slotId ? s : { ...s, bookedByBookingId: null },
          ),
        },
  );

  return {
    ok: true,
    refundAmount,
    isFullRefund,
    state: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
      ledger: [refundEntry, ...state.ledger],
      nextLedgerNumber: state.nextLedgerNumber + 1,
    },
  };
}

export function completeBooking(
  state: SkillSwapState,
  params: { bookingId: string; actorId: string },
  now = Date.now(),
): EngineResult<{ earnedCredits: number }> {
  const { bookingId, actorId } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.mentorId !== actorId) {
    return { ok: false, error: 'Only the mentor for this offer can mark it Completed.' };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cannot mark a Cancelled session as Completed.' };
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session is already marked as Completed.' };
  }
  if (now < booking.startTime) {
    return {
      ok: false,
      error: 'Cannot mark a session as Completed before its scheduled start time.',
    };
  }

  const ledgerId = `TX-${state.nextLedgerNumber}`;
  const learnerName = state.members.find((m) => m.id === booking.learnerId)?.name ?? 'Learner';

  const earningEntry: LedgerEntry = {
    id: ledgerId,
    memberId: booking.mentorId,
    type: 'earning',
    amount: booking.creditCost,
    createdAt: now,
    bookingId: booking.id,
    skillTitle: booking.skillTitle,
    note: `Earned for teaching ${learnerName}`,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id !== booking.id
      ? b
      : {
          ...b,
          status: 'Completed' as const,
          completedAt: now,
        },
  );

  return {
    ok: true,
    earnedCredits: booking.creditCost,
    state: {
      ...state,
      bookings: nextBookings,
      ledger: [earningEntry, ...state.ledger],
      nextLedgerNumber: state.nextLedgerNumber + 1,
    },
  };
}

export function rateBooking(
  state: SkillSwapState,
  params: { bookingId: string; actorId: string; score: number },
  now = Date.now(),
): EngineResult {
  const { bookingId, actorId, score } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner who attended can rate this session.' };
  }
  if (booking.status !== 'Completed') {
    return { ok: false, error: 'You can only rate a session after it is Completed.' };
  }
  if (booking.rating !== undefined) {
    return {
      ok: false,
      error: 'Rating already submitted. Only one rating per completed session is allowed.',
    };
  }
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return { ok: false, error: 'Rating must be an integer between 1 and 5.' };
  }

  const nextBookings = state.bookings.map((b) =>
    b.id !== booking.id ? b : { ...b, rating: score },
  );

  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          ratings: [
            ...o.ratings,
            { bookingId: booking.id, learnerId: actorId, score, createdAt: now },
          ],
        },
  );

  return {
    ok: true,
    state: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
    },
  };
}

export function createOffer(
  state: SkillSwapState,
  params: {
    mentorId: string;
    title: string;
    description: string;
    category: SkillCategory;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    slotStartTimes: number[];
  },
  now = Date.now(),
): EngineResult<{ offer: SkillOffer }> {
  const { mentorId, title, description, category, level, duration, creditCost, slotStartTimes } =
    params;

  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, error: 'Mentor account not found.' };
  }

  const cleanTitle = title.trim();
  if (cleanTitle.length < 3) {
    return { ok: false, error: 'Skill title must be at least 3 characters long.' };
  }

  if (!VALID_CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please choose a valid category.' };
  }
  if (!VALID_LEVELS.includes(level)) {
    return { ok: false, error: 'Please choose a valid skill level.' };
  }
  if (!VALID_DURATIONS.includes(duration)) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }
  if (!Number.isInteger(creditCost) || creditCost < MIN_CREDIT_COST || creditCost > MAX_CREDIT_COST) {
    return {
      ok: false,
      error: `Credit cost must be a whole number between ${MIN_CREDIT_COST} and ${MAX_CREDIT_COST}.`,
    };
  }
  if (!Array.isArray(slotStartTimes) || slotStartTimes.length === 0) {
    return { ok: false, error: 'Please add at least one future time slot.' };
  }

  const sortedTimes = [...slotStartTimes].sort((a, b) => a - b);
  const durationMs = duration * 60 * 1000;

  for (let i = 0; i < sortedTimes.length; i++) {
    const start = sortedTimes[i];
    if (!Number.isFinite(start)) {
      return { ok: false, error: 'One or more time slots have an invalid date/time.' };
    }
    if (start <= now) {
      return { ok: false, error: 'All time slots must be scheduled in the future.' };
    }
    if (start > now + SEVEN_DAYS_MS) {
      return { ok: false, error: 'Time slots must be within the next 7 days.' };
    }
    if (i > 0) {
      const prevStart = sortedTimes[i - 1];
      if (slotsOverlap(prevStart, prevStart + durationMs, start, start + durationMs)) {
        return { ok: false, error: 'Time slots within the same offer cannot overlap.' };
      }
    }
  }

  const offerId = `offer-${state.nextOfferNumber}`;
  const slots: TimeSlot[] = sortedTimes.map((start, idx) => ({
    id: `${offerId}-slot-${idx + 1}`,
    startTime: start,
    endTime: start + durationMs,
    bookedByBookingId: null,
  }));

  const newOffer: SkillOffer = {
    id: offerId,
    title: cleanTitle,
    description:
      description.trim() ||
      `Interactive ${duration}-minute ${level.toLowerCase()} session on ${cleanTitle}.`,
    mentorId,
    category,
    level,
    duration,
    creditCost,
    slots,
    ratings: [],
    createdAt: now,
  };

  return {
    ok: true,
    offer: newOffer,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
      nextOfferNumber: state.nextOfferNumber + 1,
    },
  };
}

export function getRecommendedOffers(
  state: SkillSwapState,
  memberId: string,
  now = Date.now(),
): SkillOffer[] {
  const bookedOfferIds = new Set(
    state.bookings.filter((b) => b.learnerId === memberId).map((b) => b.offerId),
  );
  const preferredCategories = new Set(
    state.offers.filter((o) => bookedOfferIds.has(o.id)).map((o) => o.category),
  );

  if (preferredCategories.size === 0) return [];

  return state.offers
    .filter(
      (o) =>
        o.mentorId !== memberId &&
        !bookedOfferIds.has(o.id) &&
        preferredCategories.has(o.category) &&
        getOpenSlotsCount(o, now) > 0,
    )
    .slice(0, 3);
}

export function getTopMentors(state: SkillSwapState) {
  return state.members
    .map((member) => {
      const completedCount = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed',
      ).length;
      const memberOffers = state.offers.filter((o) => o.mentorId === member.id);
      const allRatings = memberOffers.flatMap((o) => o.ratings.map((r) => r.score));
      const avgRating =
        allRatings.length > 0
          ? Math.round((allRatings.reduce((a, b) => a + b, 0) / allRatings.length) * 10) / 10
          : 0;
      return {
        member,
        completedCount,
        avgRating,
        offerCount: memberOffers.length,
      };
    })
    .sort((a, b) => b.completedCount - a.completedCount || b.avgRating - a.avgRating);
}
