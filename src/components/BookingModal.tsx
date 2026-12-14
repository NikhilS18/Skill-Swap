import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Clock, Copy, X } from 'lucide-react';
import {
  getMemberBalance,
  getOpenFutureSlots,
  validateBookingAttempt,
} from '../engine/skillSwapEngine';
import { Booking, SkillOffer, SkillSwapState } from '../types/skillswap';
import { formatTimeRange } from '../utils/formatters';

interface BookingModalProps {
  offer: SkillOffer | null;
  state: SkillSwapState;
  onClose: () => void;
  onConfirmBook: (
    offerId: string,
    slotId: string,
    learningNote: string
  ) => { ok: boolean; message: string; booking?: Booking };
}

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  state,
  onClose,
  onConfirmBook,
}) => {
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [learningNote, setLearningNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [copied, setCopied] = useState(false);

  const openSlots = offer ? getOpenFutureSlots(state, offer.id) : [];

  useEffect(() => {
    if (offer) {
      const slots = getOpenFutureSlots(state, offer.id);
      setSelectedSlotId(slots[0]?.id ?? '');
      setLearningNote('');
      setErrorMsg(null);
      setConfirmedBooking(null);
      setCopied(false);
    }
  }, [offer?.id]);

  if (!offer) return null;

  const activeMember = state.members.find((m) => m.id === state.activeMemberId)!;
  const mentor = state.members.find((m) => m.id === offer.mentorId);
  const currentBalance = getMemberBalance(state, activeMember.id);
  const remainingBalance = currentBalance - offer.creditCost;

  const liveValidation = selectedSlotId
    ? validateBookingAttempt(state, activeMember.id, offer.id, selectedSlotId)
    : null;

  const handleBookClick = () => {
    if (!selectedSlotId) {
      setErrorMsg('This skill currently has no open future slots available.');
      return;
    }
    const res = onConfirmBook(offer.id, selectedSlotId, learningNote);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    if (res.booking) {
      setConfirmedBooking(res.booking);
      setErrorMsg(null);
    }
  };

  const handleCopy = () => {
    if (!confirmedBooking) return;
    navigator.clipboard?.writeText(confirmedBooking.id).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Book ${offer.title}`}
    >
      <div className="w-full max-w-xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {offer.category} · {offer.level} · {offer.durationMins} mins
            </p>
            <h3 className="text-lg font-bold tracking-tight">{offer.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            aria-label="Close booking dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-6 space-y-5 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-xl font-bold">Session Confirmed</h4>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                {offer.creditCost} time credits held in escrow until {mentor?.name} marks the session completed.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/70 p-4 flex items-center justify-between">
              <div className="text-left">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Booking ID</p>
                <p className="font-mono text-base font-bold tabular-nums">{confirmedBooking.id}</p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 hover:bg-white dark:hover:bg-neutral-800 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy ID'}
              </button>
            </div>

            <div className="text-xs text-neutral-500 dark:text-neutral-400">
              {formatTimeRange(confirmedBooking.startTime, confirmedBooking.endTime)}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600 dark:text-neutral-400">
                Mentor: <strong className="text-neutral-900 dark:text-white">{mentor?.name}</strong>
              </span>
              <span className="font-mono font-semibold text-red-600 dark:text-red-400 tabular-nums">
                {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
              </span>
            </div>

            {/* Balance Math Strip */}
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 p-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Current Balance</p>
                <p className="font-mono text-lg font-bold tabular-nums">{currentBalance}</p>
              </div>
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Escrow Cost</p>
                <p className="font-mono text-lg font-bold text-red-600 dark:text-red-400 tabular-nums">
                  -{offer.creditCost}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">After Booking</p>
                <p
                  className={`font-mono text-lg font-bold tabular-nums ${
                    remainingBalance < 0
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {remainingBalance}
                </p>
              </div>
            </div>

            {/* Time Slots */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                Select an Open Slot (Next 7 Days)
              </label>
              {openSlots.length === 0 ? (
                <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 text-sm text-neutral-500 dark:text-neutral-400">
                  No open future slots available for this offer.
                </div>
              ) : (
                <div className="space-y-2">
                  {openSlots.map((slot) => {
                    const active = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setErrorMsg(null);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left text-sm transition-colors ${
                          active
                            ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-neutral-900 dark:text-white'
                            : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          {formatTimeRange(slot.startTime, slot.endTime)}
                        </span>
                        <span className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                          {offer.durationMins}m
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Optional Learning Goal Note */}
            <div>
              <label
                htmlFor="booking-learning-note"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5"
              >
                Pre-Session Learning Goal (Optional)
              </label>
              <input
                id="booking-learning-note"
                type="text"
                value={learningNote}
                onChange={(e) => setLearningNote(e.target.value)}
                placeholder="e.g., Focus on custom React hooks and strict TypeScript patterns"
                maxLength={140}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Pre-check or click-error banner */}
            {(errorMsg || (liveValidation && !liveValidation.ok)) && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg || liveValidation?.message}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBookClick}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors shadow-sm"
              >
                Confirm Booking ({offer.creditCost} {offer.creditCost === 1 ? 'Credit' : 'Credits'})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
