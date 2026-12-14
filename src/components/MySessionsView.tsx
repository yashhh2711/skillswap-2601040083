import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Coins, Star, XCircle, CheckCircle2 } from 'lucide-react';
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
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Clock className="h-3 w-3" />
          Booked
        </span>
      );
    }
    if (status === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" />
          Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
        <XCircle className="h-3 w-3" />
        Cancelled
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">My Sessions</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track bookings, cancel under the 2-hour refund rule, and rate completed sessions once.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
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
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {tab === 'ALL' ? 'All' : tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {sortedBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No sessions in this view
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Head to the Skill Marketplace to book an available peer session.
          </p>
          <button
            type="button"
            onClick={onGoToMarketplace}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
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
              <article
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-num text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {booking.id}
                      </span>
                      {statusBadge(booking.status)}
                      <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-amber-700 dark:text-amber-300">
                        <Coins className="h-3.5 w-3.5 text-amber-500" />
                        {booking.creditCost} credits
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {booking.skillTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Mentor: <strong className="text-slate-700 dark:text-slate-200">{mentor?.name ?? 'Mentor'}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatTimeRange(booking.startTime, booking.endTime)} ({formatRelativeTime(booking.startTime, now)})
                      </span>
                    </div>
                  </div>

                  {/* Right Action Area */}
                  <div className="flex flex-col items-start gap-2 md:items-end">
                    {booking.status === 'Booked' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(booking.id)}
                          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                        >
                          Cancel Session ({previewRefund} cr refund)
                        </button>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {isFullRefund
                            ? '≥ 2h before start: 100% full refund'
                            : '< 2h before start: 50% refund (rounded down)'}
                        </span>
                      </>
                    )}

                    {booking.status === 'Cancelled' && (
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Refunded <strong className="font-mono-num">{booking.refundAmount ?? 0}</strong> credit
                        {booking.refundAmount === 1 ? '' : 's'} · Slot reopened
                      </span>
                    )}

                    {booking.status === 'Completed' && (
                      <div className="flex flex-col items-start gap-2 md:items-end">
                        {booking.rating !== undefined ? (
                          <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            Rated {booking.rating}/5 (One-time rating submitted)
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800">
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
                              className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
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
