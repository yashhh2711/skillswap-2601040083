import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  ShieldAlert,
  X,
} from 'lucide-react';
import { Booking, Member, SkillOffer } from '../types';
import { MAX_ACTIVE_BOOKINGS } from '../engine/skillswapEngine';
import { formatRelativeTime, formatTimeRange } from '../utils/format';

interface BookingModalProps {
  offer: SkillOffer;
  mentor: Member;
  activeMember: Member;
  memberBalance: number;
  activeBookingsCount: number;
  onClose: () => void;
  onConfirmBooking: (slotId: string) => { ok: true; booking: Booking } | { ok: false; error: string };
  onGoToSessions: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  mentor,
  activeMember,
  memberBalance,
  activeBookingsCount,
  onClose,
  onConfirmBooking,
  onGoToSessions,
}) => {
  const now = Date.now();
  const sortedSlots = offer.slots.slice().sort((a, b) => a.startTime - b.startTime);
  const firstOpen = sortedSlots.find((s) => s.bookedByBookingId === null && s.startTime > now);

  const [selectedSlotId, setSelectedSlotId] = useState<string>(firstOpen?.id ?? sortedSlots[0]?.id ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const isOwnOffer = offer.mentorId === activeMember.id;

  const handleConfirm = () => {
    if (!selectedSlotId) {
      setErrorMsg('Please select a time slot.');
      return;
    }
    const result = onConfirmBooking(selectedSlotId);
    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }
    setErrorMsg(null);
    setConfirmedBooking(result.booking);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="animate-fade-in w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {offer.category} · {offer.level}
            </span>
            <h2
              id="booking-modal-title"
              className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white"
            >
              {confirmedBooking ? 'Booking Confirmed!' : offer.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Mentor: <span className="font-semibold text-slate-700 dark:text-slate-200">{mentor.name}</span> ·{' '}
              {offer.duration} min · <span className="font-mono-num font-semibold">{offer.creditCost}</span> credits
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {confirmedBooking ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Your session is reserved and <strong className="font-mono-num">{confirmedBooking.creditCost}</strong> credits have been deducted from your wallet.
                </p>
                <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Booking ID
                  </span>
                  <span className="font-mono-num text-base font-bold text-emerald-900 dark:text-emerald-200">
                    {confirmedBooking.id}
                  </span>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 text-left text-sm dark:bg-slate-800/60">
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400">Scheduled Time</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {formatTimeRange(confirmedBooking.startTime, confirmedBooking.endTime)}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400">Updated Balance</span>
                  <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                    {memberBalance} credits
                  </span>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Back to Marketplace
                </button>
                <button
                  type="button"
                  onClick={onGoToSessions}
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  View in My Sessions
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Learner Status Summary */}
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Your Balance</p>
                    <p className="font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                      {memberBalance} credits
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-indigo-500" />
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Active Bookings</p>
                    <p className="font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                      {activeBookingsCount} / {MAX_ACTIVE_BOOKINGS}
                    </p>
                  </div>
                </div>
              </div>

              {isOwnOffer && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    This is your own skill offer. Confirming a booking will be blocked by the self-booking rule.
                  </span>
                </div>
              )}

              {/* Slots List */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Select a Time Slot (next 7 days)
                </p>
                <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                  {sortedSlots.map((slot) => {
                    const isTaken = slot.bookedByBookingId !== null;
                    const isPast = slot.startTime <= now;
                    const isSelected = selectedSlotId === slot.id;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setErrorMsg(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20 dark:border-indigo-400 dark:bg-indigo-500/15'
                            : isTaken || isPast
                            ? 'border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400'
                            : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500/50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {formatTimeRange(slot.startTime, slot.endTime)}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {formatRelativeTime(slot.startTime, now)}
                            </p>
                          </div>
                        </div>

                        {isTaken ? (
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                            Taken
                          </span>
                        ) : isPast ? (
                          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                            Past
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            Open
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Validation Error Banner */}
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Confirm Booking ({offer.creditCost} cr)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
