import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Coins,
  Plus,
  Star,
  Trash2,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  Booking,
  Member,
  SessionDuration,
  SkillCategory,
  SkillLevel,
} from '../types';
import {
  VALID_CATEGORIES,
  VALID_DURATIONS,
  VALID_LEVELS,
} from '../engine/skillswapEngine';
import { formatRelativeTime, formatTimeRange } from '../utils/format';

interface MentorDeskViewProps {
  activeMember: Member;
  members: Member[];
  mentorBookings: Booking[];
  topMentors: {
    member: Member;
    completedCount: number;
    avgRating: number;
    offerCount: number;
  }[];
  onCreateOffer: (payload: {
    title: string;
    description: string;
    category: SkillCategory;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    slotStartTimes: number[];
  }) => { ok: true } | { ok: false; error: string };
  onCompleteBooking: (bookingId: string) => void;
}

export const MentorDeskView: React.FC<MentorDeskViewProps> = ({
  activeMember,
  members,
  mentorBookings,
  topMentors,
  onCreateOffer,
  onCompleteBooking,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Coding & Tech');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [slotTimes, setSlotTimes] = useState<number[]>([]);
  const [customDateTime, setCustomDateTime] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const now = Date.now();
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const sortedMentorBookings = useMemo(() => {
    return mentorBookings.slice().sort((a, b) => a.startTime - b.startTime);
  }, [mentorBookings]);

  const addPresetSlot = (hoursFromNow: number) => {
    const startMs = Date.now() + hoursFromNow * 60 * 60 * 1000;
    setSlotTimes((prev) => [...prev, startMs]);
    setFormError(null);
  };

  const addCustomSlot = () => {
    if (!customDateTime) {
      setFormError('Please pick a date and time before clicking Add Slot.');
      return;
    }
    const ms = new Date(customDateTime).getTime();
    if (!Number.isFinite(ms)) {
      setFormError('Invalid date/time selected.');
      return;
    }
    setSlotTimes((prev) => [...prev, ms]);
    setCustomDateTime('');
    setFormError(null);
  };

  const removeSlot = (index: number) => {
    setSlotTimes((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess(null);

    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost: Number(creditCost),
      slotStartTimes: slotTimes,
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setFormError(null);
    setFormSuccess(`Skill offer "${title.trim()}" published to the Marketplace!`);
    setTitle('');
    setDescription('');
    setSlotTimes([]);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Column: Create Offer Form */}
      <div className="space-y-6 lg:col-span-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Create a Skill Offer
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Publishing as <strong>{activeMember.name}</strong>. You earn credits when you mark a booked session Completed after its start time.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="offer-title"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setFormError(null);
                }}
                placeholder="e.g., FastAPI & SQLite Crash Course"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="offer-desc"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Short Description
              </label>
              <textarea
                id="offer-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will learners build or practice?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {VALID_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {VALID_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value) as SessionDuration)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {VALID_DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d} minutes
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Credit Cost (1–5)
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-num text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {/* Time Slots Builder */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-800/40">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Time Slots * (next 7 days)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  { label: '+1h', hrs: 1 },
                  { label: '+5h', hrs: 5 },
                  { label: '+1 day', hrs: 24 },
                  { label: '+2 days', hrs: 48 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => addPresetSlot(preset.hrs)}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-slate-900 dark:text-indigo-300"
                  >
                    <Plus className="h-3 w-3" />
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex gap-2">
                <input
                  type="datetime-local"
                  aria-label="Custom slot date and time"
                  value={customDateTime}
                  onChange={(e) => setCustomDateTime(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={addCustomSlot}
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-700"
                >
                  Add
                </button>
              </div>

              {slotTimes.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {slotTimes.map((ms, idx) => (
                    <li
                      key={`${ms}-${idx}`}
                      className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs dark:bg-slate-900"
                    >
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {formatTimeRange(ms, ms + duration * 60 * 1000)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSlot(idx)}
                        aria-label="Remove slot"
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Optional Enhancement: Top Mentors Leaderboard */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Top Mentors Leaderboard
            </h3>
          </div>
          <div className="space-y-2.5">
            {topMentors.map((entry, idx) => (
              <div
                key={entry.member.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-num font-bold text-slate-400">#{idx + 1}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {entry.member.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono-num">
                  <span className="text-slate-500 dark:text-slate-400">
                    {entry.completedCount} completed
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600 dark:text-amber-400">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {entry.avgRating > 0 ? entry.avgRating.toFixed(1) : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Right Column: Bookings on Mentor's Offers */}
      <div className="lg:col-span-7">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Bookings on Your Offers
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sorted by session start time. Mark Booked sessions as Completed after they start to earn credits.
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 font-mono-num text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {sortedMentorBookings.length} total
            </span>
          </div>

          {sortedMentorBookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No learners have booked your offers yet.
            </div>
          ) : (
            <div className="space-y-3">
              {sortedMentorBookings.map((booking) => {
                const learner = memberMap.get(booking.learnerId);
                const hasStarted = now >= booking.startTime;

                return (
                  <div
                    key={booking.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center dark:border-slate-800"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono-num text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {booking.id}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            booking.status === 'Booked'
                              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                              : booking.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {booking.status}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono-num text-xs font-bold text-amber-700 dark:text-amber-300">
                          <Coins className="h-3.5 w-3.5 text-amber-500" />+{booking.creditCost} cr
                        </span>
                      </div>

                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {booking.skillTitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          Learner: <strong className="text-slate-700 dark:text-slate-200">{learner?.name ?? 'Learner'}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatTimeRange(booking.startTime, booking.endTime)} ({formatRelativeTime(booking.startTime, now)})
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {booking.status === 'Booked' && (
                        <button
                          type="button"
                          onClick={() => onCompleteBooking(booking.id)}
                          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            hasStarted
                              ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                              : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {hasStarted ? 'Mark Completed' : 'Mark Completed (Not Started)'}
                        </button>
                      )}
                      {booking.status === 'Completed' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          Credits Earned
                        </span>
                      )}
                      {booking.status === 'Cancelled' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                          <XCircle className="h-4 w-4" />
                          Cancelled
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
