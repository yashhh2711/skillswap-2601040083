import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seedData';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  getOfferAverageRating,
  getOpenSlotsCount,
  rateBooking,
} from './skillswapEngine';

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

describe('SkillSwap Engine — PDF Self-Test Scenarios', () => {
  const baseNow = 1_760_000_000_000; // deterministic timestamp

  it('1. Book a 3-credit session with 10 credits -> balance becomes 7 and ledger records booking', () => {
    const state = createSeedState(baseNow);
    expect(getMemberBalance(state, 'm1')).toBe(10);

    // offer-2 is 3 credits, mentor m2, slot-2 is +5h
    const res = bookSession(
      state,
      { learnerId: 'm1', offerId: 'offer-2', slotId: 'offer-2-slot-2' },
      baseNow,
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(getMemberBalance(res.state, 'm1')).toBe(7);
    expect(res.booking.id).toMatch(/^BK-/);
    expect(res.state.ledger[0]).toMatchObject({
      memberId: 'm1',
      type: 'booking',
      amount: -3,
      bookingId: res.booking.id,
    });
  });

  it('2. Book a 5-credit session with 4 credits -> blocked: not enough credits', () => {
    const state = createSeedState(baseNow);
    // Riya (m2) starts with 4 credits
    expect(getMemberBalance(state, 'm2')).toBe(4);

    // offer-3 costs 5 credits, slot-3 is open
    const res = bookSession(
      state,
      { learnerId: 'm2', offerId: 'offer-3', slotId: 'offer-3-slot-3' },
      baseNow,
    );
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.toLowerCase()).toContain('not enough credits');
  });

  it('3. Book your own offer -> blocked with clear message', () => {
    const state = createSeedState(baseNow);
    // Aarav (m1) is mentor of offer-1
    const res = bookSession(
      state,
      { learnerId: 'm1', offerId: 'offer-1', slotId: 'offer-1-slot-1' },
      baseNow,
    );
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.toLowerCase()).toContain('own skill offer');
  });

  it('4. Book a slot already taken by someone else -> blocked: slot unavailable', () => {
    const state = createSeedState(baseNow);
    // offer-5-slot-3 is already booked by m2 (BK-1003)
    const res = bookSession(
      state,
      { learnerId: 'm1', offerId: 'offer-5', slotId: 'offer-5-slot-3' },
      baseNow,
    );
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.toLowerCase()).toContain('already booked');
  });

  it('4b. Book a slot in the past -> blocked: slot unavailable', () => {
    const state = createSeedState(baseNow);
    // offer-12-slot-2 is -2 days (also booked, let's test an unbooked past slot by passing now > slot.startTime)
    const futureNow = baseNow + 2 * HOUR; // offer-2-slot-1 (+1h) is now in the past
    const res = bookSession(
      state,
      { learnerId: 'm1', offerId: 'offer-2', slotId: 'offer-2-slot-1' },
      futureNow,
    );
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.toLowerCase()).toContain('past');
  });

  it('5. Hold 3 active bookings and try a fourth -> blocked: booking limit reached', () => {
    const state = createSeedState(baseNow);
    // Liam (m5) has 3 active bookings and 7 credits
    const res = bookSession(
      state,
      { learnerId: 'm5', offerId: 'offer-4', slotId: 'offer-4-slot-1' },
      baseNow,
    );
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.toLowerCase()).toContain('booking limit reached');
  });

  it('6. Book two sessions at overlapping times -> second booking is blocked', () => {
    const state = createSeedState(baseNow);
    // offer-2-slot-1 is +1h..+2h (cost 3)
    const first = bookSession(
      state,
      { learnerId: 'm1', offerId: 'offer-2', slotId: 'offer-2-slot-1' },
      baseNow,
    );
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    // offer-4-slot-1 is +1h15m..+1h45m (overlaps +1h..+2h!)
    const second = bookSession(
      first.state,
      { learnerId: 'm1', offerId: 'offer-4', slotId: 'offer-4-slot-1' },
      baseNow,
    );
    expect(second.ok).toBe(false);
    if (second.ok) return;
    expect(second.error.toLowerCase()).toContain('overlaps');
  });

  it('7. Cancel 5 hours before start (cost 3) -> full refund of 3 credits; slot reopens', () => {
    const state = createSeedState(baseNow);
    const booked = bookSession(
      state,
      { learnerId: 'm1', offerId: 'offer-2', slotId: 'offer-2-slot-2' }, // +5h, cost 3
      baseNow,
    );
    expect(booked.ok).toBe(true);
    if (!booked.ok) return;
    expect(getMemberBalance(booked.state, 'm1')).toBe(7);

    const cancelled = cancelBooking(
      booked.state,
      { bookingId: booked.booking.id, actorId: 'm1' },
      baseNow,
    );
    expect(cancelled.ok).toBe(true);
    if (!cancelled.ok) return;

    expect(cancelled.refundAmount).toBe(3);
    expect(cancelled.isFullRefund).toBe(true);
    expect(getMemberBalance(cancelled.state, 'm1')).toBe(10);

    // Slot reopened
    const offer2 = cancelled.state.offers.find((o) => o.id === 'offer-2')!;
    const slot2 = offer2.slots.find((s) => s.id === 'offer-2-slot-2')!;
    expect(slot2.bookedByBookingId).toBeNull();
  });

  it('8. Cancel 1 hour before start (cost 3) -> 50% refund rounded down (1 credit)', () => {
    const state = createSeedState(baseNow);
    const booked = bookSession(
      state,
      { learnerId: 'm1', offerId: 'offer-2', slotId: 'offer-2-slot-1' }, // +1h, cost 3
      baseNow,
    );
    expect(booked.ok).toBe(true);
    if (!booked.ok) return;
    expect(getMemberBalance(booked.state, 'm1')).toBe(7);

    const cancelled = cancelBooking(
      booked.state,
      { bookingId: booked.booking.id, actorId: 'm1' },
      baseNow,
    );
    expect(cancelled.ok).toBe(true);
    if (!cancelled.ok) return;

    expect(cancelled.refundAmount).toBe(1); // Math.floor(3 / 2) === 1
    expect(cancelled.isFullRefund).toBe(false);
    expect(getMemberBalance(cancelled.state, 'm1')).toBe(8);
  });

  it('9. Try to cancel a Completed session -> not allowed', () => {
    const state = createSeedState(baseNow);
    // Complete BK-1001 (started 30m ago, mentor m3)
    const completed = completeBooking(
      state,
      { bookingId: 'BK-1001', actorId: 'm3' },
      baseNow,
    );
    expect(completed.ok).toBe(true);
    if (!completed.ok) return;

    const cancelAttempt = cancelBooking(
      completed.state,
      { bookingId: 'BK-1001', actorId: 'm4' },
      baseNow,
    );
    expect(cancelAttempt.ok).toBe(false);
    if (cancelAttempt.ok) return;
    expect(cancelAttempt.error.toLowerCase()).toContain('completed');
  });

  it('10. Mentor marks a session Completed before it starts -> not allowed', () => {
    const state = createSeedState(baseNow);
    // BK-1002 is +8h in the future, mentor m3
    const res = completeBooking(
      state,
      { bookingId: 'BK-1002', actorId: 'm3' },
      baseNow,
    );
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.toLowerCase()).toContain('before its scheduled start time');
  });

  it('11. Mentor marks a session Completed after it starts -> mentor wallet increases & ledger entry added', () => {
    const state = createSeedState(baseNow);
    const beforeBalance = getMemberBalance(state, 'm3');
    // BK-1001 started 30m ago, cost 5, mentor m3
    const res = completeBooking(
      state,
      { bookingId: 'BK-1001', actorId: 'm3' },
      baseNow,
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.earnedCredits).toBe(5);
    expect(getMemberBalance(res.state, 'm3')).toBe(beforeBalance + 5);
    expect(res.state.ledger[0]).toMatchObject({
      memberId: 'm3',
      type: 'earning',
      amount: 5,
      bookingId: 'BK-1001',
    });
  });

  it('11b. Mentor cannot mark a Cancelled session as Completed', () => {
    const state = createSeedState(baseNow);
    const cancelled = cancelBooking(
      state,
      { bookingId: 'BK-1002', actorId: 'm4' },
      baseNow,
    );
    expect(cancelled.ok).toBe(true);
    if (!cancelled.ok) return;

    const completeAttempt = completeBooking(
      cancelled.state,
      { bookingId: 'BK-1002', actorId: 'm3' },
      baseNow + 10 * HOUR,
    );
    expect(completeAttempt.ok).toBe(false);
    if (completeAttempt.ok) return;
    expect(completeAttempt.error.toLowerCase()).toContain('cancelled');
  });

  it('12. Rate a completed session once -> updates offer average rating; second rating is blocked', () => {
    const state = createSeedState(baseNow);
    const completed = completeBooking(
      state,
      { bookingId: 'BK-1001', actorId: 'm3' },
      baseNow,
    );
    expect(completed.ok).toBe(true);
    if (!completed.ok) return;

    const offerBefore = completed.state.offers.find((o) => o.id === 'offer-3')!;
    const ratingBefore = getOfferAverageRating(offerBefore);
    expect(ratingBefore).toEqual({ average: 5, count: 1 });

    const rated = rateBooking(
      completed.state,
      { bookingId: 'BK-1001', actorId: 'm4', score: 3 },
      baseNow,
    );
    expect(rated.ok).toBe(true);
    if (!rated.ok) return;

    const offerAfter = rated.state.offers.find((o) => o.id === 'offer-3')!;
    expect(getOfferAverageRating(offerAfter)).toEqual({ average: 4, count: 2 });

    const secondRating = rateBooking(
      rated.state,
      { bookingId: 'BK-1001', actorId: 'm4', score: 5 },
      baseNow,
    );
    expect(secondRating.ok).toBe(false);
    if (secondRating.ok) return;
    expect(secondRating.error.toLowerCase()).toContain('rating already submitted');
  });

  it('13. Create an offer with no time slot -> rejected with an error; valid offer succeeds', () => {
    const state = createSeedState(baseNow);
    const bad = createOffer(
      state,
      {
        mentorId: 'm1',
        title: 'Docker Basics',
        description: 'Containers 101',
        category: 'Coding & Tech',
        level: 'Beginner',
        duration: 30,
        creditCost: 2,
        slotStartTimes: [],
      },
      baseNow,
    );
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.error.toLowerCase()).toContain('at least one');

    const good = createOffer(
      state,
      {
        mentorId: 'm1',
        title: 'Docker Basics',
        description: 'Containers 101',
        category: 'Coding & Tech',
        level: 'Beginner',
        duration: 30,
        creditCost: 2,
        slotStartTimes: [baseNow + 3 * HOUR],
      },
      baseNow,
    );
    expect(good.ok).toBe(true);
    if (!good.ok) return;
    expect(good.state.offers.length).toBe(state.offers.length + 1);
  });

  it('14. Fully booked offer has 0 open slots', () => {
    const state = createSeedState(baseNow);
    const offer12 = state.offers.find((o) => o.id === 'offer-12')!;
    expect(getOpenSlotsCount(offer12, baseNow)).toBe(0);
  });
});
