import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Coins, Star, XCircle } from 'lucide-react';
import { Booking, BookingStatus, Member } from '../types';
import { TWO_HOURS_MS } from '../engine/skillswapEngine';
import { formatRelativeTime, formatTimeRange } from '../utils/format';

interface MySessionsViewProps {
  bookings: Booking[];
  members: Member[];
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, score: number) => void;
  onGoToMarketplace: () => void;
}

export const MySessionsView: React.FC<MySessionsViewProps> = ({
  bookings,
  members,
  onCancelBooking,
  onRateBooking,
  onGoToMarketplace,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});

  const now = Date.now();
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const sortedBookings = useMemo(() => {
    return bookings
      .filter((b) => statusFilter === 'ALL' || b.status === statusFilter)
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [bookings, statusFilter]);

  const statusBadge = (status: BookingStatus) => {
    if (status === 'Booked') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-bold text-sky-700 dark:text-sky-300">
          <Clock className="h-3 w-3" />
          Booked
        </span>
      );
    }
    if (status === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" />
          Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-slate-500/30 bg-slate-500/10 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-400">
        <XCircle className="h-3 w-3" />
        Cancelled
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
            My Sessions
          </h1>
          <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
            Track bookings, cancel under the 2-hour refund rule, and rate completed sessions once.
          </p>
        </div>

        <div className="ss-surface flex flex-wrap gap-1.5 rounded-full p-1">
          {(['ALL', 'Booked', 'Completed', 'Cancelled'] as const).map((tab) => {
            const count =
              tab === 'ALL'
                ? bookings.length
                : bookings.filter((b) => b.status === tab).length;
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-300'
                }`}
              >
                {tab === 'ALL' ? 'All' : tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {sortedBookings.length === 0 ? (
        <div className="ss-card rounded-2xl p-12 text-center">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No sessions in this view
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-[#94A3B8]">
            Head to the Skill Marketplace to book an available peer session.
          </p>
          <button
            type="button"
            onClick={onGoToMarketplace}
            className="mt-4 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-400"
          >
            Browse Marketplace
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedBookings.map((booking) => {
            const mentor = memberMap.get(booking.mentorId);
            const msUntilStart = booking.startTime - now;
            const isFullRefund = msUntilStart >= TWO_HOURS_MS;
            const previewRefund = isFullRefund
              ? booking.creditCost
              : Math.floor(booking.creditCost / 2);
            const selectedStars = draftRatings[booking.id] ?? 5;

            return (
              <article key={booking.id} className="ss-card rounded-2xl p-5">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="ss-surface rounded-lg px-2.5 py-0.5 font-mono-num text-xs font-bold text-slate-700 dark:text-slate-300">
                        {booking.id}
                      </span>
                      {statusBadge(booking.status)}
                      <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <Coins className="h-3.5 w-3.5 text-emerald-500" />
                        {booking.creditCost} credits
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {booking.skillTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-[#94A3B8]">
                      <span>
                        Mentor:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {mentor?.name ?? 'Mentor'}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                        {formatTimeRange(booking.startTime, booking.endTime)} (
                        {formatRelativeTime(booking.startTime, now)})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2 md:items-end">
                    {booking.status === 'Booked' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(booking.id)}
                          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
                        >
                          Cancel Session ({previewRefund} cr refund)
                        </button>
                        <span className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                          {isFullRefund
                            ? '≥ 2h before start: 100% full refund'
                            : '< 2h before start: 50% refund (rounded down)'}
                        </span>
                      </>
                    )}

                    {booking.status === 'Cancelled' && (
                      <span className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                        Refunded <strong className="font-mono-num">{booking.refundAmount ?? 0}</strong>{' '}
                        credit{booking.refundAmount === 1 ? '' : 's'} · Slot reopened
                      </span>
                    )}

                    {booking.status === 'Completed' && (
                      <div className="flex flex-col items-start gap-2 md:items-end">
                        {booking.rating !== undefined ? (
                          <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            Rated {booking.rating}/5 (One-time rating submitted)
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="ss-surface flex items-center gap-1 rounded-xl px-3 py-1.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  aria-label={`Rate ${star} stars`}
                                  onClick={() =>
                                    setDraftRatings((prev) => ({ ...prev, [booking.id]: star }))
                                  }
                                  className="p-0.5 transition hover:scale-110"
                                >
                                  <Star
                                    className={`h-4 w-4 ${
                                      star <= selectedStars
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-300 dark:text-slate-600'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRateBooking(booking.id, selectedStars)}
                              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-400"
                            >
                              Submit Rating
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
