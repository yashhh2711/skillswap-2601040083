import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Award,
  Calendar,
  ChevronDown,
  Clock,
  Coins,
  Filter,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { Member, SkillCategory, SkillLevel, SkillOffer } from '../types';
import {
  MAX_ACTIVE_BOOKINGS,
  VALID_CATEGORIES,
  VALID_LEVELS,
  getOfferAverageRating,
  getOpenSlotsCount,
} from '../engine/skillswapEngine';
import { getInitials } from '../utils/format';

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc' | 'slots-desc';

interface MarketplaceViewProps {
  offers: SkillOffer[];
  recommendedOffers: SkillOffer[];
  members: Member[];
  activeMember: Member;
  memberBalance: number;
  activeBookingsCount: number;
  onSelectOffer: (offer: SkillOffer) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  offers,
  recommendedOffers,
  members,
  activeMember,
  memberBalance,
  activeBookingsCount,
  onSelectOffer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | SkillCategory>('ALL');
  const [levelFilter, setLevelFilter] = useState<'ALL' | SkillLevel>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');

  const now = Date.now();
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = offers.filter((offer) => {
      if (categoryFilter !== 'ALL' && offer.category !== categoryFilter) return false;
      if (levelFilter !== 'ALL' && offer.level !== levelFilter) return false;

      if (q) {
        const mentorName = memberMap.get(offer.mentorId)?.name.toLowerCase() ?? '';
        const titleMatch = offer.title.toLowerCase().includes(q);
        const mentorMatch = mentorName.includes(q);
        if (!titleMatch && !mentorMatch) return false;
      }
      return true;
    });

    return matched.slice().sort((a, b) => {
      if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
      if (sortBy === 'slots-desc') return getOpenSlotsCount(b, now) - getOpenSlotsCount(a, now);
      const rA = getOfferAverageRating(a).average;
      const rB = getOfferAverageRating(b).average;
      if (rB !== rA) return rB - rA;
      return getOpenSlotsCount(b, now) - getOpenSlotsCount(a, now);
    });
  }, [offers, searchQuery, categoryFilter, levelFilter, sortBy, memberMap, now]);

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setLevelFilter('ALL');
    setSortBy('rating-desc');
  };

  const levelBadgeClass = (level: SkillLevel) => {
    if (level === 'Beginner') {
      return 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    }
    if (level === 'Intermediate') {
      return 'border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300';
    }
    return 'border border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300';
  };

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringPct = Math.min(1, Math.max(0, memberBalance / 15));
  const ringOffset = ringCircumference * (1 - ringPct);

  return (
    <div className="space-y-6">
      {/* Hero Welcome Card */}
      <section className="ss-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        {/* Subtle left emerald gradient accent */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-emerald-500/15 via-emerald-500/5 to-transparent" />

        <div className="relative z-10 flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono-num text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <Award className="h-3.5 w-3.5 text-emerald-500" />
                Enrollment No: 2601040083
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-300/80 bg-slate-100/80 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                Teach 1 Hour · Learn 1 Hour
              </span>
            </div>

            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Welcome back, {activeMember.name.split(' ')[0]}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-[#94A3B8]">
              Build balanced learning habits through peer exchange. Explore{' '}
              <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
                {offers.length}
              </span>{' '}
              curated sessions, track your time credits, and grow at your own pace.
            </p>
          </div>

          {/* Right-side metric cards inside banner */}
          <div className="grid shrink-0 grid-cols-1 gap-3.5 sm:grid-cols-3">
            {/* Circular Progress Ring Card */}
            <div className="ss-surface flex items-center gap-3 rounded-2xl px-4 py-3">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <span className="font-mono-num absolute text-sm font-extrabold text-slate-900 dark:text-white">
                  {memberBalance}
                </span>
              </div>
              <div className="whitespace-nowrap">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                  Credits
                </p>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Live Wallet
                </p>
              </div>
            </div>

            {/* Active Slots Card */}
            <div className="ss-surface flex flex-col justify-center rounded-2xl px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                  Active Slots
                </p>
                <span className="font-mono-num text-sm font-extrabold text-slate-900 dark:text-white">
                  {activeBookingsCount} / {MAX_ACTIVE_BOOKINGS}
                </span>
              </div>
              <div className="mt-2.5 flex gap-1.5">
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className={`h-2 flex-1 rounded-full transition-all ${
                      idx < activeBookingsCount
                        ? 'bg-emerald-500 shadow-sm shadow-emerald-500/40'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-[#94A3B8]">
                Max 3 concurrent
              </p>
            </div>

            {/* Offers Live Card */}
            <div className="ss-surface flex flex-col justify-center rounded-2xl px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                Offers Live
              </p>
              <div className="mt-1 flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="font-mono-num text-xl font-extrabold text-slate-900 dark:text-white">
                  {offers.length}
                </span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  peer skills
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#94A3B8]">
                6 categories
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended for You */}
      {recommendedOffers.length > 0 && (
        <section className="ss-card rounded-2xl p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Recommended for {activeMember.name}
            </h2>
            <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Matched to your booked categories
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {recommendedOffers.map((offer) => {
              const mentor = memberMap.get(offer.mentorId);
              const { average } = getOfferAverageRating(offer);
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onSelectOffer(offer)}
                  className="ss-surface flex items-center justify-between rounded-xl p-3 text-left transition hover:border-emerald-500/40"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {offer.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                      {mentor?.name} · {offer.creditCost} cr · ★ {average > 0 ? average : 'New'}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Book
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Filter Bar */}
      <section className="ss-card rounded-2xl p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            {/* Search Input */}
            <div className="relative sm:col-span-2 lg:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="marketplace-search" className="sr-only">
                Search by skill title or mentor name
              </label>
              <input
                id="marketplace-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by skill title or mentor name..."
                className="ss-surface w-full rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500/60 focus:outline-none dark:text-white dark:placeholder-[#94A3B8]"
              />
            </div>

            {/* Category Dropdown */}
            <div className="relative lg:col-span-3">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="category-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | SkillCategory)}
                className="ss-surface w-full appearance-none rounded-xl py-2.5 pl-9 pr-8 text-sm font-medium text-slate-800 focus:border-emerald-500/60 focus:outline-none dark:text-slate-100"
              >
                <option value="ALL" className="dark:bg-[#0F172A]">All Categories</option>
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="dark:bg-[#0F172A]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Level Dropdown */}
            <div className="relative lg:col-span-2">
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="level-filter" className="sr-only">
                Filter by level
              </label>
              <select
                id="level-filter"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value as 'ALL' | SkillLevel)}
                className="ss-surface w-full appearance-none rounded-xl py-2.5 pl-3.5 pr-8 text-sm font-medium text-slate-800 focus:border-emerald-500/60 focus:outline-none dark:text-slate-100"
              >
                <option value="ALL" className="dark:bg-[#0F172A]">All Levels</option>
                {VALID_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl} className="dark:bg-[#0F172A]">
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="relative lg:col-span-2">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="sort-offers" className="sr-only">
                Sort offers
              </label>
              <select
                id="sort-offers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="ss-surface w-full appearance-none rounded-xl py-2.5 pl-9 pr-8 text-sm font-medium text-slate-800 focus:border-emerald-500/60 focus:outline-none dark:text-slate-100"
              >
                <option value="rating-desc" className="dark:bg-[#0F172A]">Top Rated</option>
                <option value="cost-asc" className="dark:bg-[#0F172A]">Cost: Low to High</option>
                <option value="cost-desc" className="dark:bg-[#0F172A]">Cost: High to Low</option>
                <option value="slots-desc" className="dark:bg-[#0F172A]">Most Open Slots</option>
              </select>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#94A3B8]">
            <span>
              Showing{' '}
              <strong className="font-mono-num text-slate-900 dark:text-white">
                {filteredOffers.length}
              </strong>{' '}
              of <span className="font-mono-num">{offers.length}</span> skill offers
            </span>
            {(searchQuery || categoryFilter !== 'ALL' || levelFilter !== 'ALL') && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3-Column Skill Cards Grid */}
      {filteredOffers.length === 0 ? (
        <div className="ss-card rounded-2xl p-12 text-center">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No skill offers match your filters
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-[#94A3B8]">
            Try clearing your search or switching category/level filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/25 hover:bg-emerald-400"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOffers.map((offer) => {
            const mentor = memberMap.get(offer.mentorId);
            const openSlots = getOpenSlotsCount(offer, now);
            const isFullyBooked = openSlots === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;
            const { average, count } = getOfferAverageRating(offer);

            return (
              <article
                key={offer.id}
                className="ss-card flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40"
              >
                <div>
                  {/* Category & Level Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {offer.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${levelBadgeClass(
                          offer.level,
                        )}`}
                      >
                        {offer.level}
                      </span>
                      {isFullyBooked && (
                        <span className="rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                          Fully Booked
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-3.5 font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-[#94A3B8]">
                    {offer.description}
                  </p>

                  {/* Mentor & Rating Row */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ring-1 ring-white/15"
                        style={{ backgroundColor: mentor?.avatarColor ?? '#10B981' }}
                      >
                        {getInitials(mentor?.name ?? 'M')}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {mentor?.name ?? 'Unknown Mentor'}
                        </span>
                        {isOwnOffer && (
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                            Your Offer
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-mono-num">
                        {count > 0 ? average.toFixed(1) : 'New'}
                      </span>
                      {count > 0 && (
                        <span className="text-slate-400 dark:text-[#94A3B8]">({count})</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Metadata + CTA */}
                <div className="mt-5 border-t border-slate-200/70 pt-3.5 dark:border-slate-800/80">
                  <div className="mb-3.5 flex items-center justify-between text-xs text-slate-600 dark:text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-emerald-500" />
                      {offer.duration} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                        {openSlots}
                      </span>{' '}
                      open slot{openSlots === 1 ? '' : 's'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-num font-bold text-emerald-700 dark:text-emerald-300">
                      <Coins className="h-3.5 w-3.5 text-emerald-500" />
                      {offer.creditCost} cr
                    </span>
                  </div>

                  {isFullyBooked ? (
                    <button
                      type="button"
                      disabled
                      className="ss-surface w-full cursor-not-allowed rounded-xl py-2.5 text-sm font-semibold text-slate-400 dark:text-slate-500"
                    >
                      Fully Booked
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectOffer(offer)}
                      className={`w-full rounded-xl py-2.5 text-sm font-semibold transition ${
                        isOwnOffer
                          ? 'ss-surface text-slate-700 hover:border-emerald-500/40 dark:text-slate-200'
                          : 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-400'
                      }`}
                    >
                      {isOwnOffer ? 'Your Offer (Self-Booking Blocked)' : 'Select Slot & Book'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
