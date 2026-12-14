import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Copy,
  Lock,
  Radar,
  Search,
  ShieldCheck,
  Star,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { BuilderAboutShowcase } from '../components/BuilderAboutShowcase';
import { DataFlowCanvas } from '../components/DataFlowCanvas';
import { TiltCard } from '../components/TiltCard';
import { TimeCoreCanvas } from '../components/TimeCoreCanvas';
import {
  calculateRefundPreview,
  getMentorStats,
  getOfferRatingStats,
  getOpenFutureSlots,
} from '../engine/skillSwapEngine';
import { AppView, Member, SkillCategory, SkillOffer, SkillSwapState } from '../types/skillswap';
import { formatDateTime } from '../utils/formatters';

interface HomePageProps {
  state: SkillSwapState;
  onNavigate: (view: AppView, category?: SkillCategory, query?: string) => void;
  onBookOffer: (offer: SkillOffer) => void;
  onInspectMentor: (mentor: Member) => void;
  onOpenRadar: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  state,
  onNavigate,
  onBookOffer,
  onInspectMentor,
  onOpenRadar,
}) => {
  const [heroSearch, setHeroSearch] = useState('');
  const [copiedCred, setCopiedCred] = useState(false);
  // Live 2-Hour Refund Policy Simulator state
  const [simCost, setSimCost] = useState<number>(3);
  const [simMinutesBefore, setSimMinutesBefore] = useState<number>(55);

  const simPreview = useMemo(() => {
    const fakeStart = Date.now() + simMinutesBefore * 60 * 1000;
    return calculateRefundPreview(simCost, fakeStart, Date.now());
  }, [simCost, simMinutesBefore]);

  // Featured React & TypeScript hero card
  const heroOffer =
    state.offers.find((o) => o.title === 'React & TypeScript') ?? state.offers[0];
  const heroMentor = state.members.find((m) => m.id === heroOffer.mentorId);
  const heroRating = getOfferRatingStats(state, heroOffer.id);
  const heroOpenSlots = getOpenFutureSlots(state, heroOffer.id);

  // Live dynamic KPIs
  const totalOpenSlots = useMemo(
    () =>
      state.slots.filter((s) => !s.isBooked && s.startTime > Date.now()).length,
    [state.slots]
  );
  const completedSessions = useMemo(
    () => state.bookings.filter((b) => b.status === 'Completed').length,
    [state.bookings]
  );
  const creditsCirculating = useMemo(
    () => state.ledger.reduce((acc, tx) => acc + Math.abs(tx.amount), 0),
    [state.ledger]
  );

  // Curated 3 showcase offers
  const showcaseOffers = useMemo(() => {
    const picks = ['o1', 'o2', 'o10'];
    return picks
      .map((id) => state.offers.find((o) => o.id === id))
      .filter((o): o is SkillOffer => Boolean(o));
  }, [state.offers]);

  const recentLedger = useMemo(
    () => [...state.ledger].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5),
    [state.ledger]
  );

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Data-Flow Dark Hero + Floating 3D React & TypeScript Card (Matches Screenshot + Video) */}
      <section className="pt-2">
        <div className="relative rounded-3xl bg-neutral-950 text-white border border-neutral-800 overflow-hidden shadow-2xl">
          {/* Animated Horizontal Data-Flow Particle Streams */}
          <div className="absolute inset-0 z-0 opacity-95">
            <DataFlowCanvas />
          </div>
          {/* Subtle readability scrim on the left half */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-transparent"
          />

          <div className="relative z-10 p-6 sm:p-10 lg:p-14 grid lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Copy & Thought */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs font-mono font-semibold tracking-wider text-emerald-400">
                BUILDER: NIKHIL S · ROLL NO: {state.rollNumber}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-balance">
                Trade skills, not money.{' '}
                <span className="font-script text-5xl sm:text-6xl lg:text-7xl text-red-400 font-bold">
                  Learn.
                </span>{' '}
                <span className="font-script text-5xl sm:text-6xl lg:text-7xl text-emerald-400 font-bold">
                  Teach.
                </span>{' '}
                Grow.
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 max-w-xl leading-relaxed">
                Exchange{' '}
                <span className="font-script text-2xl text-emerald-300 font-semibold">
                  one honest hour
                </span>{' '}
                of what you know for one hour of what you want to master. Every booking locks cleanly in escrow—zero platform fees, zero credit drift.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-colors shadow-lg whitespace-nowrap"
                >
                  Explore Skills
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenRadar}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-neutral-700 bg-neutral-900/80 hover:border-emerald-500 text-white font-semibold text-sm transition-colors backdrop-blur-md whitespace-nowrap"
                >
                  <Radar className="w-4 h-4 text-emerald-400" />
                  Smart Match Radar
                </button>
              </div>

              {/* Quick Skill Search Bar + Instant Chips (inspired by Google Skills video) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onNavigate('marketplace', undefined, heroSearch.trim());
                }}
                className="pt-2 space-y-2.5 max-w-xl"
              >
                <div className="flex items-center gap-2 rounded-2xl border border-neutral-700/80 bg-neutral-900/90 p-1.5 backdrop-blur-md">
                  <Search className="w-4 h-4 text-neutral-400 ml-3 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="What skill do you want to exchange today?"
                    className="flex-1 bg-transparent px-2 py-2 text-sm text-white placeholder:text-neutral-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Search
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-neutral-400">Try:</span>
                  {['React & TypeScript', 'Python', 'Figma', 'Guitar', 'Machine Learning'].map(
                    (term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => onNavigate('marketplace', undefined, term)}
                        className="px-2.5 py-1 rounded-lg border border-neutral-800 bg-neutral-900/80 hover:border-emerald-500 text-neutral-300 hover:text-white transition-colors"
                      >
                        {term}
                      </button>
                    )
                  )}
                </div>
              </form>
            </div>

            {/* Right Floating 3D React & TypeScript Card (matching video layout) */}
            <div className="lg:col-span-5 flex items-center justify-center relative py-4">
              {/* Floating mini satellite badges around the 3D card */}
              <div className="hidden sm:flex absolute -top-1 left-2 z-20 px-3 py-1.5 rounded-xl border border-neutral-700/80 bg-neutral-900/90 backdrop-blur-md text-xs font-mono text-emerald-400 shadow-lg items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Escrow Protected
              </div>
              <div className="hidden sm:flex absolute -bottom-1 right-2 z-20 px-3 py-1.5 rounded-xl border border-neutral-700/80 bg-neutral-900/90 backdrop-blur-md text-xs font-mono text-red-400 shadow-lg items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                {heroRating.average > 0 ? heroRating.average.toFixed(1) : '5.0'} Verified
              </div>

              <TiltCard className="w-full rounded-2xl border border-neutral-700/80 bg-neutral-900/85 backdrop-blur-xl p-6 shadow-2xl">
                <div className="flex items-center justify-between text-xs text-neutral-400 mb-3">
                  <span className="font-mono text-emerald-400">REACT &amp; TYPESCRIPT MODE</span>
                  <span className="font-mono tabular-nums">
                    {heroOpenSlots.length} open slots
                  </span>
                </div>

                <div className="rounded-xl bg-neutral-950/90 border border-neutral-800 p-4 mb-4">
                  <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 mb-2">
                    <span>src/App.tsx</span>
                    <span className="text-red-400 font-semibold">
                      {heroOffer.creditCost} Credits · {heroOffer.durationMins}m
                    </span>
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    {heroOffer.title}
                  </h2>
                  <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
                    {heroOffer.description}
                  </p>
                  <div className="mt-3 pt-3 border-t border-neutral-800 font-mono text-[11px] text-emerald-400 flex items-center justify-between">
                    <span>Level: {heroOffer.level}</span>
                    <span>Strict Type-Safe UI</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => heroMentor && onInspectMentor(heroMentor)}
                    className="flex items-center gap-2.5 text-left group"
                  >
                    <span className="w-9 h-9 rounded-lg bg-red-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {heroMentor?.avatarInitials}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors">
                        {heroMentor?.name}
                      </span>
                      <span className="block text-[11px] text-neutral-400">
                        Inspect mentor profile
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookOffer(heroOffer)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    Book Session
                  </button>
                </div>
              </TiltCard>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Live Economy KPI Strip */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Active Skill Offers</p>
            <p className="font-mono text-2xl font-bold tabular-nums mt-1">
              {state.offers.length}
            </p>
          </div>
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Open Future Slots</p>
            <p className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
              {totalOpenSlots}
            </p>
          </div>
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Completed Sessions</p>
            <p className="font-mono text-2xl font-bold tabular-nums mt-1">
              {completedSessions}
            </p>
          </div>
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Credits Circulating</p>
            <p className="font-mono text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums mt-1">
              {creditsCirculating}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Awwwards-Style About & Builder Signature Showcase */}
      <BuilderAboutShowcase rollNumber={state.rollNumber} onNavigate={onNavigate} />

      {/* 3. Discover / Exchange / Grow Editorial 3-Panel Row */}
      <section className="grid md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-7 space-y-3">
          <p className="font-mono text-xs font-semibold text-red-600 dark:text-red-400">
            01. Discover
          </p>
          <h3 className="text-2xl font-bold tracking-tight">Discover</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Browse 16 peer-led workshops across React &amp; TypeScript, UI/UX in Figma, Python, Guitar, and Strategy.
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-7 space-y-3">
          <p className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            02. Exchange
          </p>
          <h3 className="text-2xl font-bold tracking-tight">Exchange</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Spend 1–5 time credits to book a slot. Credits hold safely in escrow until your mentor marks the session completed.
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-7 space-y-3">
          <p className="font-mono text-xs font-semibold text-red-600 dark:text-red-400">
            03. Grow
          </p>
          <h3 className="text-2xl font-bold tracking-tight">Grow</h3>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Teach your own skills on the Mentor Desk, earn credits back, and build verified 5-star reviews.
          </p>
        </div>
      </section>

      {/* 3. Find your next skill — Featured 3-Card Row */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              Find your next skill
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
              Curated live workshops open for booking right now.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="text-sm font-semibold text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
          >
            Explore all {state.offers.length} skills
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {showcaseOffers.map((offer) => {
            const mentor = state.members.find((m) => m.id === offer.mentorId);
            const openCount = getOpenFutureSlots(state, offer.id).length;
            const rating = getOfferRatingStats(state, offer.id);
            return (
              <div
                key={offer.id}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 flex flex-col justify-between gap-5 hover:border-emerald-600 dark:hover:border-emerald-500 transition-colors"
              >
                <div className="space-y-2.5">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {offer.category} · {offer.level} · {offer.durationMins}m
                  </p>
                  <h3 className="text-lg font-bold tracking-tight">{offer.title}</h3>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">
                    {offer.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => mentor && onInspectMentor(mentor)}
                    className="text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400"
                  >
                    {mentor?.name}
                    {rating.count > 0 && ` · ★ ${rating.average}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookOffer(offer)}
                    disabled={openCount === 0}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 hover:bg-red-600 dark:hover:bg-emerald-400 transition-colors disabled:opacity-40"
                  >
                    {openCount === 0 ? 'Fully Booked' : `${offer.creditCost} Credits`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Interactive 3D Time Core + "Your Skills Are Your Currency." */}
      <section className="grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Interactive 3D Time Core
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            Your Skills Are Your Currency.
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-lg">
            Rotate the 3D Time Core or click any orbiting discipline token to jump straight into filtered peer sessions.
          </p>
          <div className="flex items-center gap-6 pt-2 text-sm">
            <div>
              <p className="font-mono text-lg font-bold text-red-600 dark:text-red-400">10 Credits</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Starting Member Balance</p>
            </div>
            <div className="h-8 w-px bg-neutral-200 dark:bg-neutral-800" />
            <div>
              <p className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                0.00 Drift
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Deterministic Ledger</p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
          <TimeCoreCanvas
            darkMode={state.theme === 'dark'}
            onSelectCategory={(cat) => onNavigate('marketplace', cat)}
          />
        </div>
      </section>

      {/* 5. High-Contrast Obsidian Section: "Your time is your currency." + Data-Flow Backdrop + Refund Simulator */}
      <section className="relative rounded-3xl bg-neutral-950 text-white p-6 sm:p-10 border border-neutral-800 overflow-hidden space-y-8">
        <div className="absolute inset-0 z-0 opacity-35">
          <DataFlowCanvas />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Transparent Escrow &amp; Refund Rules
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
              Your time is your currency.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('wallet')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-neutral-700 bg-neutral-900/70 hover:border-emerald-500 text-xs font-semibold transition-colors whitespace-nowrap self-start md:self-auto"
          >
            Open Time Vault
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3-Node Escrow Flow (Matching Video's Dark Section) */}
        <div className="relative z-10 grid sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/75 backdrop-blur-md p-5 text-center space-y-1">
            <p className="text-xs text-neutral-400">Step 1 · Booking</p>
            <p className="font-bold text-base">Learner Wallet</p>
            <p className="font-mono text-sm font-bold text-red-400">-3 Credits Held</p>
          </div>
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/75 backdrop-blur-md p-5 text-center space-y-1">
            <p className="text-xs text-neutral-400">Step 2 · Neutral Hold</p>
            <p className="font-bold text-base">Escrow Vault</p>
            <p className="font-mono text-sm font-bold text-white">Protected Until Start</p>
          </div>
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/75 backdrop-blur-md p-5 text-center space-y-1">
            <p className="text-xs text-neutral-400">Step 3 · Mark Completed</p>
            <p className="font-bold text-base">Mentor Wallet</p>
            <p className="font-mono text-sm font-bold text-emerald-400">+3 Credits Released</p>
          </div>
        </div>

        <div className="relative z-10 grid lg:grid-cols-12 gap-8">
          {/* Interactive 2-Hour Refund Policy Calculator */}
          <div className="lg:col-span-6 rounded-2xl border border-neutral-800 bg-neutral-900/80 backdrop-blur-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Clock className="w-4 h-4 text-red-400" />
                Live 2-Hour Refund Policy Calculator
              </h3>
              <span className="font-mono text-xs text-neutral-400">Real-Clock Rule</span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-neutral-300 mb-1.5">
                  <span>Session Credit Cost</span>
                  <span className="font-mono font-bold tabular-nums">{simCost} Credits</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSimCost(c)}
                      className={`py-1.5 rounded-lg font-mono text-xs font-semibold border transition-colors ${
                        simCost === c
                          ? 'border-red-500 bg-red-600 text-white'
                          : 'border-neutral-700 bg-neutral-950 text-neutral-300 hover:border-neutral-500'
                      }`}
                    >
                      {c} cr
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-neutral-300 mb-1.5">
                  <span>Cancelled Before Start</span>
                  <span className="font-mono font-bold tabular-nums">
                    {simMinutesBefore >= 60
                      ? `${Math.floor(simMinutesBefore / 60)}h ${simMinutesBefore % 60}m`
                      : `${simMinutesBefore} mins`}
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={360}
                  step={5}
                  value={simMinutesBefore}
                  onChange={(e) => setSimMinutesBefore(Number(e.target.value))}
                  aria-label="Minutes before session start"
                  className="w-full accent-emerald-500"
                />
                <div className="flex justify-between text-[11px] text-neutral-400 mt-1">
                  <button
                    type="button"
                    onClick={() => setSimMinutesBefore(55)}
                    className="hover:text-white underline"
                  >
                    Preset: 55m (&lt;2h)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimMinutesBefore(300)}
                    className="hover:text-white underline"
                  >
                    Preset: 5h (&ge;2h)
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-neutral-800 text-center">
              <div>
                <p className="text-[11px] text-neutral-400">Policy Tier</p>
                <p
                  className={`font-mono text-sm font-bold mt-0.5 ${
                    simPreview.isFullRefund ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {simPreview.isFullRefund ? '100% Full' : '50% Floor'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-neutral-400">Learner Refund</p>
                <p className="font-mono text-sm font-bold text-emerald-400 tabular-nums mt-0.5">
                  +{simPreview.refundAmount} cr
                </p>
              </div>
              <div>
                <p className="text-[11px] text-neutral-400">Cancel Reserve</p>
                <p className="font-mono text-sm font-bold text-neutral-300 tabular-nums mt-0.5">
                  {simPreview.unrefunded} cr
                </p>
              </div>
            </div>
          </div>

          {/* Recent Ledger Activity Feed */}
          <div className="lg:col-span-6 rounded-2xl border border-neutral-800 bg-neutral-900/80 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Recent Ledger Activity
              </h3>
              <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified
              </span>
            </div>

            <div className="divide-y divide-neutral-800">
              {recentLedger.map((tx) => {
                const member = state.members.find((m) => m.id === tx.memberId);
                return (
                  <div
                    key={tx.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {member?.name} · {tx.skillTitle}
                      </p>
                      <p className="text-xs text-neutral-400 truncate">
                        {tx.type.toUpperCase()} · {formatDateTime(tx.timestamp)}
                      </p>
                    </div>
                    <span
                      className={`font-mono font-bold tabular-nums shrink-0 ${
                        tx.amount > 0
                          ? 'text-emerald-400'
                          : tx.amount < 0
                          ? 'text-red-400'
                          : 'text-neutral-400'
                      }`}
                    >
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Shape Your Future Self — Role Paths & Learn-Build-Earn Verified Credential */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Guided Peer Roadmaps
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
              Shape your{' '}
              <span className="font-script text-5xl text-red-600 dark:text-red-400 font-bold">
                future
              </span>{' '}
              self
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ranks')}
            className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            View Leaderboard &amp; Badges
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              role: 'Full-Stack React Builder',
              category: 'Programming' as SkillCategory,
              skills: ['React & TypeScript', 'Data Structures & Algorithms'],
              credits: 7,
            },
            {
              role: 'Product & Brand Designer',
              category: 'Design' as SkillCategory,
              skills: ['Graphic Design', 'Digital Illustration'],
              credits: 6,
            },
            {
              role: 'AI & Python Practitioner',
              category: 'Programming' as SkillCategory,
              skills: ['Python Programming', 'Machine Learning 101'],
              credits: 8,
            },
            {
              role: 'Confident Communicator',
              category: 'Business' as SkillCategory,
              skills: ['Public Speaking', 'Spoken English'],
              credits: 4,
            },
          ].map((track) => (
            <button
              key={track.role}
              type="button"
              onClick={() => onNavigate('marketplace', track.category)}
              className="text-left rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 flex flex-col justify-between gap-4 hover:border-emerald-600 transition-colors"
            >
              <div className="space-y-2">
                <p className="font-mono text-xs text-red-600 dark:text-red-400 font-semibold">
                  {track.category} Track
                </p>
                <h3 className="font-bold text-base tracking-tight">{track.role}</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {track.skills.join(' → ')}
                </p>
              </div>
              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {track.credits} Credits Total
                </span>
                <span className="font-semibold inline-flex items-center gap-1">
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Learn · Build · Earn Verified SkillSwap Credential Card */}
        {(() => {
          const activeMember = state.members.find((m) => m.id === state.activeMemberId)!;
          const mStats = getMentorStats(state, activeMember.id);
          const learnerCompleted = state.bookings.filter(
            (b) => b.learnerId === activeMember.id && b.status === 'Completed'
          ).length;
          const credText = `SkillSwap Verified Credential | Builder/Member: ${activeMember.name} | Roll No: ${state.rollNumber} | Sessions Taught: ${mStats.completedCount} | Sessions Learned: ${learnerCompleted} | Arcade XP: ${activeMember.gamerXp}`;

          return (
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <p className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Learn · Build · Earn Credentials
                </p>
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {activeMember.name}&apos;s Verified SkillSwap Passport
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  Completed teaching: <strong className="font-mono">{mStats.completedCount}</strong> · Completed learning: <strong className="font-mono">{learnerCompleted}</strong> · Arcade XP: <strong className="font-mono">{activeMember.gamerXp}</strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-mono">
                  <Award className="w-4 h-4 text-red-500" />
                  Roll {state.rollNumber}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(credText).catch(() => {});
                    setCopiedCred(true);
                    setTimeout(() => setCopiedCred(false), 1800);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 hover:bg-emerald-600 dark:hover:bg-emerald-400 text-xs font-semibold transition-colors"
                >
                  {copiedCred ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedCred ? 'Credential Copied' : 'Copy Credential'}
                </button>
              </div>
            </div>
          );
        })()}
      </section>

      {/* 7. Bold Crimson-Emerald Closing CTA Banner (Matches Video's "Your next skill is one exchange away") */}
      <section className="rounded-3xl bg-gradient-to-r from-red-600 via-red-700 to-emerald-700 text-white p-10 sm:p-14 text-center space-y-6">
        <div className="space-y-3 max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
            Your next skill is one exchange away
          </h2>
          <p className="text-sm sm:text-base text-white/90">
            Start with 10 time credits as Nikhil S, book a live peer session, or teach what you already know.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="px-6 py-3 rounded-xl bg-white text-neutral-950 hover:bg-neutral-100 font-semibold text-sm transition-colors whitespace-nowrap"
          >
            Start exploring
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mentor')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-950/35 hover:bg-neutral-950/55 border border-white/25 text-white font-semibold text-sm transition-colors whitespace-nowrap"
          >
            <UserCheck className="w-4 h-4" />
            Start mentoring
          </button>
        </div>
      </section>
    </div>
  );
};
