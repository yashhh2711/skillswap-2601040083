import React, { useMemo, useState } from 'react';
import {
  Award,
  Clock,
  Coins,
  Filter,
  Search,
  Sparkles,
  Star,
  Calendar,
  ArrowUpDown,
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
      // default: rating-desc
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
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30';
    }
    if (level === 'Intermediate') {
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30';
    }
    return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30';
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner with Prominent Enrollment Badge */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-600 via-indigo-700 to-teal-600 p-6 text-white shadow-lg sm:p-8 dark:border-indigo-500/30">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 font-mono-num text-xs font-bold tracking-wide text-white backdrop-blur-sm">
                <Award className="h-3.5 w-3.5 text-amber-300" />
                Enrollment No: 2601040083
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-400/20 px-3 py-1 text-xs font-semibold text-teal-100">
                Teach 1 Hour · Learn 1 Hour
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Swap skills with peers. Every credit accounted for.
            </h1>
            <p className="text-sm leading-relaxed text-indigo-100 sm:text-base">
              Signed in as <strong className="text-white">{activeMember.name}</strong> ({activeMember.tagline}). Browse{' '}
              <span className="font-mono-num font-semibold text-white">{offers.length}</span> peer-led skill offers, book open slots, or switch members anytime in the header.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
                Wallet
              </p>
              <p className="mt-1 font-mono-num text-2xl font-extrabold text-white">
                {memberBalance} <span className="text-xs font-medium">cr</span>
              </p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
                Active
              </p>
              <p className="mt-1 font-mono-num text-2xl font-extrabold text-white">
                {activeBookingsCount}
                <span className="text-sm font-medium text-indigo-200">/{MAX_ACTIVE_BOOKINGS}</span>
              </p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
                Offers
              </p>
              <p className="mt-1 font-mono-num text-2xl font-extrabold text-white">
                {offers.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Enhancement: Recommended for You */}
      {recommendedOffers.length > 0 && (
        <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-500/20 dark:bg-indigo-950/30">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Recommended for {activeMember.name}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Based on categories you&apos;ve booked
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
                  className="flex items-center justify-between rounded-xl border border-indigo-200/80 bg-white p-3 text-left transition hover:border-indigo-400 hover:shadow-sm dark:border-indigo-500/30 dark:bg-slate-900 dark:hover:border-indigo-400"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {offer.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {mentor?.name} · {offer.creditCost} cr · ★ {average > 0 ? average : 'New'}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    Book
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Filters & Sort Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-800"
            />
          </div>

          {/* Category Filter */}
          <div className="relative md:col-span-3">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | SkillCategory)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="ALL">All Categories</option>
              {VALID_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <label htmlFor="level-filter" className="sr-only">
              Filter by level
            </label>
            <select
              id="level-filter"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'ALL' | SkillLevel)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="ALL">All Levels</option>
              {VALID_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="relative md:col-span-2">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="sort-offers" className="sr-only">
              Sort offers
            </label>
            <select
              id="sort-offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="rating-desc">Top Rated</option>
              <option value="cost-asc">Cost: Low to High</option>
              <option value="cost-desc">Cost: High to Low</option>
              <option value="slots-desc">Most Open Slots</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Showing <strong className="font-mono-num text-slate-800 dark:text-slate-200">{filteredOffers.length}</strong> of{' '}
            <span className="font-mono-num">{offers.length}</span> skill offers
          </span>
          {(searchQuery || categoryFilter !== 'ALL' || levelFilter !== 'ALL') && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No skill offers match your filters
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search or switching category/level filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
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
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {offer.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${levelBadgeClass(
                          offer.level,
                        )}`}
                      >
                        {offer.level}
                      </span>
                      {isFullyBooked && (
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
                          Fully Booked
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 dark:text-white">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                    {offer.description}
                  </p>

                  {/* Mentor Row */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: mentor?.avatarColor ?? '#4f46e5' }}
                      >
                        {getInitials(mentor?.name ?? 'M')}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {mentor?.name ?? 'Unknown Mentor'}
                        </p>
                        {isOwnOffer && (
                          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                            Your Offer
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-mono-num">
                        {count > 0 ? average.toFixed(1) : 'New'}
                      </span>
                      {count > 0 && (
                        <span className="text-slate-400">({count})</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Metadata + CTA */}
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="mb-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {offer.duration} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-mono-num font-semibold">{openSlots}</span> open slot
                      {openSlots === 1 ? '' : 's'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-num font-bold text-amber-700 dark:text-amber-300">
                      <Coins className="h-3.5 w-3.5 text-amber-500" />
                      {offer.creditCost} cr
                    </span>
                  </div>

                  {isFullyBooked ? (
                    <button
                      type="button"
                      disabled
                      className="w-full cursor-not-allowed rounded-xl bg-slate-100 py-2.5 text-sm font-semibold text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                    >
                      Fully Booked
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectOffer(offer)}
                      className={`w-full rounded-xl py-2.5 text-sm font-semibold transition ${
                        isOwnOffer
                          ? 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                          : 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700'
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
