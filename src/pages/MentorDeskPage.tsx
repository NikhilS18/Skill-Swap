import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react';
import { CreateOfferInput } from '../engine/skillSwapEngine';
import {
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillSwapState,
} from '../types/skillswap';
import { formatDateTime, formatTimeRange } from '../utils/formatters';

interface MentorDeskPageProps {
  state: SkillSwapState;
  onCreateOffer: (input: CreateOfferInput) => { ok: boolean; message: string };
  onCompleteSession: (bookingId: string) => void;
}

const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Creative',
  'Business',
  'Academics',
  'Strategy',
];

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const MentorDeskPage: React.FC<MentorDeskPageProps> = ({
  state,
  onCreateOffer,
  onCompleteSession,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [durationMins, setDurationMins] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [slotTimes, setSlotTimes] = useState<number[]>(() => [
    Date.now() + 24 * 60 * 60 * 1000,
  ]);
  const [customDateTime, setCustomDateTime] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const mentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === state.activeMemberId)
      .sort((a, b) => a.startTime - b.startTime);
  }, [state.bookings, state.activeMemberId]);

  const myOffers = useMemo(() => {
    return state.offers.filter((o) => o.mentorId === state.activeMemberId);
  }, [state.offers, state.activeMemberId]);

  const handleAddRelativeSlot = (hoursFromNow: number) => {
    const ts = Date.now() + hoursFromNow * 60 * 60 * 1000;
    setSlotTimes((prev) => [...prev, ts]);
    setFormError(null);
  };

  const handleAddCustomSlot = () => {
    if (!customDateTime) return;
    const parsed = new Date(customDateTime).getTime();
    if (Number.isNaN(parsed)) {
      setFormError('Invalid date/time selected.');
      return;
    }
    setSlotTimes((prev) => [...prev, parsed]);
    setCustomDateTime('');
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onCreateOffer({
      mentorId: state.activeMemberId,
      title,
      description,
      category,
      level,
      durationMins,
      creditCost,
      slotStartTimes: slotTimes,
    });
    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setTitle('');
    setDescription('');
    setSlotTimes([Date.now() + 24 * 60 * 60 * 1000]);
    setFormError(null);
  };

  return (
    <div className="space-y-10 pb-16">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
          Mentor Desk
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
          Teach Skills &amp; Complete Sessions
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Publish workshops within the next 7 days and release escrowed credits once sessions start.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Create Skill Offer Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold tracking-tight">Publish New Skill Offer</h2>

          <div>
            <label htmlFor="offer-title" className="block text-xs font-semibold mb-1">
              Skill Title
            </label>
            <input
              id="offer-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., System Design Mock Interview"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label htmlFor="offer-desc" className="block text-xs font-semibold mb-1">
              Workshop Description
            </label>
            <textarea
              id="offer-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will learners walk away with in one session?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="offer-cat" className="block text-xs font-semibold mb-1">
                Category
              </label>
              <select
                id="offer-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="offer-level" className="block text-xs font-semibold mb-1">
                Level
              </label>
              <select
                id="offer-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-sm"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-semibold mb-1">Duration</span>
              <div className="grid grid-cols-2 gap-2">
                {([30, 60] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationMins(d)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      durationMins === d
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-neutral-200 dark:border-neutral-800'
                    }`}
                  >
                    {d} mins
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold mb-1">Credit Cost (1–5)</span>
              <div className="grid grid-cols-5 gap-1">
                {[1, 2, 3, 4, 5].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCreditCost(c)}
                    className={`py-2 rounded-lg font-mono text-xs font-bold border transition-colors ${
                      creditCost === c
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-neutral-200 dark:border-neutral-800'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Slot Builder */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Open Time Slots (Next 7 Days)</span>
              <span className="font-mono text-xs text-neutral-500">{slotTimes.length} added</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[3, 12, 24, 48].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => handleAddRelativeSlot(h)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-800 hover:border-emerald-600"
                >
                  <Plus className="w-3 h-3" />+{h}h
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={customDateTime}
                onChange={(e) => setCustomDateTime(e.target.value)}
                aria-label="Custom slot start time"
                className="flex-1 px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              />
              <button
                type="button"
                onClick={handleAddCustomSlot}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Add
              </button>
            </div>

            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {slotTimes.map((ts, idx) => (
                <div
                  key={`${ts}-${idx}`}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs"
                >
                  <span>{formatDateTime(ts)}</span>
                  <button
                    type="button"
                    onClick={() => setSlotTimes((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-red-500 hover:text-red-600"
                    aria-label="Remove slot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
          >
            Publish Skill Offer
          </button>
        </form>

        {/* Mentor Bookings Queue */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">
                Incoming Mentor Queue ({mentorBookings.length})
              </h2>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Sorted chronologically
              </span>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-10 text-center text-sm text-neutral-500">
                No learners have booked your skill offers yet.
              </div>
            ) : (
              <div className="space-y-3">
                {mentorBookings.map((b) => {
                  const learner = state.members.find((m) => m.id === b.learnerId);
                  const hasStarted = now > b.startTime;
                  const canComplete = b.status === 'Booked' && hasStarted;

                  return (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                          <span className="font-mono font-semibold text-neutral-900 dark:text-white">
                            {b.id}
                          </span>
                          <span>·</span>
                          <span
                            className={`font-semibold ${
                              b.status === 'Booked'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : b.status === 'Completed'
                                ? 'text-neutral-900 dark:text-white'
                                : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {b.status}
                          </span>
                          <span>·</span>
                          <span className="font-mono">+{b.creditCost} cr</span>
                        </div>

                        <h3 className="font-bold text-base truncate">{b.skillTitle}</h3>
                        <p className="text-xs text-neutral-600 dark:text-neutral-400">
                          Learner: <strong className="text-neutral-900 dark:text-white">{learner?.name}</strong> ·{' '}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTimeRange(b.startTime, b.endTime)}
                          </span>
                        </p>
                        {b.learningNote && (
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 italic">
                            Goal: &ldquo;{b.learningNote}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="shrink-0">
                        {b.status === 'Booked' ? (
                          <div className="flex flex-col items-end gap-1">
                            <button
                              type="button"
                              disabled={!canComplete}
                              onClick={() => onCompleteSession(b.id)}
                              className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-neutral-200 dark:disabled:bg-neutral-800 disabled:text-neutral-500 transition-colors whitespace-nowrap"
                            >
                              Mark Completed (+{b.creditCost} cr)
                            </button>
                            {!hasStarted && (
                              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                Available after session start time
                              </span>
                            )}
                          </div>
                        ) : b.status === 'Completed' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                            Credits Released
                          </span>
                        ) : (
                          <span className="text-xs text-neutral-400">Cancelled</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Published Offers */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
              Your Published Offers ({myOffers.length})
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {myOffers.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm truncate">{o.title}</span>
                    <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400">
                      {o.creditCost} cr
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {o.category} · {o.level} · {o.durationMins}m
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
