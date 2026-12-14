import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  List,
  NotebookPen,
  Star,
  X,
} from 'lucide-react';
import { calculateRefundPreview } from '../engine/skillSwapEngine';
import { Booking, BookingStatus, SkillSwapState } from '../types/skillswap';
import { formatCountdown, formatTimeRange } from '../utils/formatters';

interface SessionsPageProps {
  state: SkillSwapState;
  onCancelBooking: (bookingId: string) => void;
  onRateSession: (bookingId: string, stars: number, comment: string) => void;
  onSaveLearningNote: (bookingId: string, note: string) => void;
}

export const SessionsPage: React.FC<SessionsPageProps> = ({
  state,
  onCancelBooking,
  onRateSession,
  onSaveLearningNote,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [calendarView, setCalendarView] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [ratingTarget, setRatingTarget] = useState<Booking | null>(null);
  const [stars, setStars] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const myBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === state.activeMemberId)
      .sort((a, b) => a.startTime - b.startTime);
  }, [state.bookings, state.activeMemberId]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return myBookings;
    return myBookings.filter((b) => b.status === statusFilter);
  }, [myBookings, statusFilter]);

  const upcomingBooked = useMemo(
    () => myBookings.filter((b) => b.status === 'Booked'),
    [myBookings]
  );

  const cancelPreview = cancelTarget
    ? calculateRefundPreview(cancelTarget.creditCost, cancelTarget.startTime, now)
    : null;

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
            My Sessions &amp; Ratings
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
            Scheduled Learning &amp; Reviews
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Active bookings: {upcomingBooked.length} / 3 max · Live 2-hour refund policy enforced.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCalendarView((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-emerald-600 text-xs font-semibold transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          {calendarView ? <List className="w-4 h-4" /> : <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
          {calendarView ? 'List View' : 'Upcoming Calendar View'}
        </button>
      </div>

      {/* Filter Tabs */}
      {!calendarView && (
        <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
          {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {calendarView ? (
        <div className="space-y-4">
          <h2 className="text-base font-bold">Upcoming Booked Timeline</h2>
          {upcomingBooked.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-10 text-center text-sm text-neutral-500">
              You have no upcoming booked sessions on your calendar.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingBooked.map((b) => {
                const mentor = state.members.find((m) => m.id === b.mentorId);
                const countdown = formatCountdown(b.startTime, now);
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-neutral-500">{b.id}</span>
                      <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {b.creditCost} cr
                      </span>
                    </div>
                    <h3 className="font-bold text-base">{b.skillTitle}</h3>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400">
                      Mentor: {mentor?.name}
                    </p>
                    <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                      {formatTimeRange(b.startTime, b.endTime)}
                    </p>
                    <p className="text-xs font-mono text-red-600 dark:text-red-400">
                      {countdown.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-12 text-center text-sm text-neutral-500 dark:text-neutral-400">
          No sessions match this status filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const mentor = state.members.find((m) => m.id === b.mentorId);
            const countdown = formatCountdown(b.startTime, now);
            const existingRating = state.ratings.find((r) => r.bookingId === b.id);

            return (
              <div
                key={b.id}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-mono font-semibold text-neutral-800 dark:text-neutral-200">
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
                    <span className="font-mono tabular-nums">{b.creditCost} Credits</span>
                  </div>

                  <h3 className="text-lg font-bold tracking-tight">{b.skillTitle}</h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-600 dark:text-neutral-400">
                    <span>Mentor: <strong className="text-neutral-900 dark:text-white">{mentor?.name}</strong></span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTimeRange(b.startTime, b.endTime)}
                    </span>
                  </div>

                  {b.status === 'Booked' && (
                    <p
                      className={`text-xs font-mono font-medium ${
                        countdown.hasStarted
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {countdown.label}
                    </p>
                  )}

                  {b.status === 'Cancelled' && b.refundAmount !== null && (
                    <p className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                      Refunded +{b.refundAmount} credit{b.refundAmount === 1 ? '' : 's'}
                    </p>
                  )}

                  {/* Learning Goal Note */}
                  {editingNoteId === b.id ? (
                    <div className="flex items-center gap-2 pt-1 max-w-lg">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Write your learning goal for this session..."
                        className="flex-1 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onSaveLearningNote(b.id, noteDraft);
                          setEditingNoteId(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="p-1.5 text-neutral-500 hover:text-neutral-900"
                        aria-label="Cancel note edit"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 pt-0.5">
                      <NotebookPen className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {b.learningNote ? `Goal: ${b.learningNote}` : 'No learning goal note yet'}
                      </span>
                      {b.status === 'Booked' && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(b.id);
                            setNoteDraft(b.learningNote);
                          }}
                          className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium shrink-0"
                        >
                          Edit note
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Zone */}
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {b.status === 'Booked' && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold border border-red-300 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap"
                    >
                      Cancel Booking
                    </button>
                  )}

                  {b.status === 'Completed' && !existingRating && (
                    <button
                      type="button"
                      onClick={() => {
                        setRatingTarget(b);
                        setStars(5);
                        setReviewComment('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
                    >
                      <Star className="w-3.5 h-3.5" />
                      Rate Session
                    </button>
                  )}

                  {b.status === 'Completed' && existingRating && (
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Rated {existingRating.stars}/5</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal (Real-Time 2-Hour Rule Preview) */}
      {cancelTarget && cancelPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm booking cancellation"
        >
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-6 space-y-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/15 text-red-600 dark:text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Cancel {cancelTarget.skillTitle}?</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Booking {cancelTarget.id} · {formatTimeRange(cancelTarget.startTime, cancelTarget.endTime)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Policy Triggered</span>
                <span
                  className={`font-semibold ${
                    cancelPreview.isFullRefund
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {cancelPreview.isFullRefund ? '>= 2h before start (100%)' : '< 2h before start (50% floor)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-neutral-400">Refund to Wallet</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  +{cancelPreview.refundAmount} Credits
                </span>
              </div>
              <div className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400">
                <span>Cancellation Reserve</span>
                <span className="font-mono tabular-nums">{cancelPreview.unrefunded} Credits</span>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-800"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelBooking(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {ratingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Rate completed session"
        >
          <div className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Rate {ratingTarget.skillTitle}</h3>
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                aria-label="Close rating modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Sessions can be rated strictly once. Your rating immediately updates the mentor&apos;s marketplace average.
            </p>

            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStars(n)}
                  aria-label={`Rate ${n} stars`}
                  className="p-1.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      n <= stars
                        ? 'fill-red-500 text-red-500'
                        : 'text-neutral-300 dark:text-neutral-700'
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Optional short feedback for your mentor..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRateSession(ratingTarget.id, stars, reviewComment);
                  setRatingTarget(null);
                }}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Submit {stars}-Star Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
