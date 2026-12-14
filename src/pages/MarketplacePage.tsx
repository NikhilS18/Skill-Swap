import React, { useMemo, useState } from 'react';
import {
  LayoutGrid,
  List,
  Orbit,
  RotateCcw,
  Search,
  Star,
} from 'lucide-react';
import { SkillGalaxyView } from '../components/SkillGalaxyView';
import { getOfferRatingStats, getOpenFutureSlots } from '../engine/skillSwapEngine';
import {
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
} from '../types/skillswap';

interface MarketplacePageProps {
  state: SkillSwapState;
  initialCategory: SkillCategory | 'All';
  initialSearch?: string;
  onClearInitialCategory: () => void;
  onBookOffer: (offer: SkillOffer) => void;
  onInspectMentor: (mentor: Member) => void;
}

const CATEGORIES: (SkillCategory | 'All')[] = [
  'All',
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Creative',
  'Business',
  'Academics',
  'Strategy',
];

const LEVELS: (SkillLevel | 'All')[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

type SortMode = 'cost-asc' | 'cost-desc' | 'rating-desc' | 'rating-asc';
type ViewMode = 'grid' | 'list' | 'galaxy';

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  state,
  initialCategory,
  initialSearch = '',
  onClearInitialCategory,
  onBookOffer,
  onInspectMentor,
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<SkillCategory | 'All'>(initialCategory);
  const [level, setLevel] = useState<SkillLevel | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortMode>('rating-desc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Keep synced when jumped from Time Core, Home Search, or Command Palette
  React.useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  React.useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.offers.filter((offer) => {
      const mentor = state.members.find((m) => m.id === offer.mentorId);
      const matchesSearch =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        (mentor?.name.toLowerCase().includes(q) ?? false);
      const matchesCategory = category === 'All' || offer.category === category;
      const matchesLevel = level === 'All' || offer.level === level;
      return matchesSearch && matchesCategory && matchesLevel;
    });

    return list.sort((a, b) => {
      const ra = getOfferRatingStats(state, a.id).average;
      const rb = getOfferRatingStats(state, b.id).average;
      if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
      if (sortBy === 'rating-asc') return ra - rb;
      return rb - ra;
    });
  }, [state, search, category, level, sortBy]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setLevel('All');
    setSortBy('rating-desc');
    onClearInitialCategory();
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
            Skill Marketplace
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
            Curiosity looks good on you.
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Showing {filteredOffers.length} of {state.offers.length} peer-led skill workshops.
          </p>
        </div>

        {/* View Switcher: Grid / List / 3D Galaxy */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('galaxy')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'galaxy'
                ? 'bg-neutral-950 text-emerald-400 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            3D Galaxy
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-4 relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by skill title or mentor name..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SkillCategory | 'All')}
            aria-label="Filter by category"
            className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as SkillLevel | 'All')}
            aria-label="Filter by level"
            className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l === 'All' ? 'All Levels' : l}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            aria-label="Sort offers"
            className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            <option value="rating-desc">Rating: High → Low</option>
            <option value="rating-asc">Rating: Low → High</option>
            <option value="cost-asc">Cost: Low → High</option>
            <option value="cost-desc">Cost: High → Low</option>
          </select>
        </div>

        <div className="lg:col-span-1">
          <button
            type="button"
            onClick={handleResetFilters}
            title="Clear all filters"
            className="w-full h-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="lg:hidden">Clear</span>
          </button>
        </div>
      </div>

      {/* Results Area */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-12 text-center space-y-3">
          <p className="text-base font-bold">No matching skill offers found</p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Try clearing your search query or adjusting the category and level filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : viewMode === 'galaxy' ? (
        <SkillGalaxyView
          offers={filteredOffers}
          state={state}
          onSelectOffer={onBookOffer}
        />
      ) : viewMode === 'list' ? (
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
          {filteredOffers.map((offer) => {
            const mentor = state.members.find((m) => m.id === offer.mentorId);
            const openCount = getOpenFutureSlots(state, offer.id).length;
            const rating = getOfferRatingStats(state, offer.id);
            const isOwn = offer.mentorId === state.activeMemberId;
            return (
              <div
                key={offer.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {offer.category} · {offer.level} · {offer.durationMins} mins
                  </p>
                  <h3 className="font-bold text-base truncate">{offer.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
                    <button
                      type="button"
                      onClick={() => mentor && onInspectMentor(mentor)}
                      className="font-medium hover:text-red-600 dark:hover:text-red-400 underline-offset-2 hover:underline"
                    >
                      {mentor?.name}
                    </button>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                      {rating.count > 0 ? `${rating.average.toFixed(1)} (${rating.count})` : 'New'}
                    </span>
                    <span>·</span>
                    <span
                      className={
                        openCount === 0
                          ? 'text-red-600 dark:text-red-400 font-semibold'
                          : 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      }
                    >
                      {openCount === 0 ? 'Fully Booked' : `${openCount} open slots`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-bold tabular-nums">
                    {offer.creditCost} {offer.creditCost === 1 ? 'Credit' : 'Credits'}
                  </span>
                  {isOwn ? (
                    <button
                      type="button"
                      onClick={() => onBookOffer(offer)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-red-500 transition-colors whitespace-nowrap"
                    >
                      Your Offer
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={openCount === 0}
                      onClick={() => onBookOffer(offer)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-neutral-200 dark:disabled:bg-neutral-800 disabled:text-neutral-500 transition-colors whitespace-nowrap"
                    >
                      {openCount === 0 ? 'Fully Booked' : 'Book Session'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => {
            const mentor = state.members.find((m) => m.id === offer.mentorId);
            const openCount = getOpenFutureSlots(state, offer.id).length;
            const rating = getOfferRatingStats(state, offer.id);
            const isOwn = offer.mentorId === state.activeMemberId;

            return (
              <div
                key={offer.id}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 flex flex-col justify-between gap-4 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span>
                      {offer.category} · {offer.level} · {offer.durationMins}m
                    </span>
                    <span className="font-mono font-bold text-red-600 dark:text-red-400 tabular-nums">
                      {offer.creditCost} cr
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold tracking-tight">{offer.title}</h3>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1.5 line-clamp-2">
                      {offer.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => mentor && onInspectMentor(mentor)}
                      className="flex items-center gap-2 text-left group"
                    >
                      <span className="w-7 h-7 rounded-lg bg-neutral-900 dark:bg-neutral-800 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                        {mentor?.avatarInitials}
                      </span>
                      <span className="font-medium text-neutral-800 dark:text-neutral-200 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                        {mentor?.name}
                      </span>
                    </button>

                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
                      <Star className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                      {rating.count > 0 ? `${rating.average.toFixed(1)} (${rating.count})` : 'New'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        openCount === 0
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {openCount === 0
                        ? 'Fully Booked'
                        : `${openCount} open ${openCount === 1 ? 'slot' : 'slots'}`}
                    </span>

                    {isOwn ? (
                      <button
                        type="button"
                        onClick={() => onBookOffer(offer)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-neutral-300 dark:border-neutral-700 hover:border-red-500 transition-colors whitespace-nowrap"
                      >
                        Your Offer
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={openCount === 0}
                        onClick={() => onBookOffer(offer)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-neutral-200 dark:disabled:bg-neutral-800 disabled:text-neutral-500 transition-colors whitespace-nowrap"
                      >
                        {openCount === 0 ? 'Fully Booked' : 'Book Session'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
