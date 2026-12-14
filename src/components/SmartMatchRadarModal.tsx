import React, { useEffect, useMemo, useState } from 'react';
import { Radar, Sparkles, Star, X } from 'lucide-react';
import {
  getMemberBalance,
  getOfferRatingStats,
  getOpenFutureSlots,
  validateBookingAttempt,
} from '../engine/skillSwapEngine';
import { SkillOffer, SkillSwapState } from '../types/skillswap';

interface SmartMatchRadarModalProps {
  open: boolean;
  state: SkillSwapState;
  onClose: () => void;
  onSelectOffer: (offer: SkillOffer) => void;
}

export const SmartMatchRadarModal: React.FC<SmartMatchRadarModalProps> = ({
  open,
  state,
  onClose,
  onSelectOffer,
}) => {
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    if (!open) return;
    setScanning(true);
    const id = window.setTimeout(() => setScanning(false), 850);
    return () => window.clearTimeout(id);
  }, [open, state.activeMemberId]);

  const activeMember = state.members.find((m) => m.id === state.activeMemberId)!;
  const balance = getMemberBalance(state, activeMember.id);

  const recommendations = useMemo(() => {
    const pastOfferIds = new Set(
      state.bookings
        .filter((b) => b.learnerId === activeMember.id)
        .map((b) => b.offerId)
    );
    const pastCategories = new Set(
      state.offers
        .filter((o) => pastOfferIds.has(o.id))
        .map((o) => o.category)
    );

    return state.offers
      .filter((o) => o.mentorId !== activeMember.id)
      .map((offer) => {
        const openSlots = getOpenFutureSlots(state, offer.id);
        const validSlot = openSlots.find(
          (slot) =>
            validateBookingAttempt(state, activeMember.id, offer.id, slot.id).ok
        );
        const rating = getOfferRatingStats(state, offer.id);

        let score = 0;
        const reasons: string[] = [];

        if (offer.creditCost <= balance) {
          score += 30;
          reasons.push(`Within your ${balance}-credit budget`);
        }
        if (validSlot) {
          score += 35;
          reasons.push('Fits your free schedule (zero overlap)');
        }
        if (pastCategories.has(offer.category)) {
          score += 20;
          reasons.push(`Matches your interest in ${offer.category}`);
        }
        if (rating.average >= 4.5) {
          score += 25;
          reasons.push(`Top-rated mentor (${rating.average.toFixed(1)}★)`);
        } else {
          score += 10;
        }
        if (openSlots.length === 0) {
          score -= 100;
        }

        return { offer, score, reasons, validSlot, rating };
      })
      .filter((item) => item.score > 0 && item.validSlot)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [state, activeMember.id, balance]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Smart Match Radar"
    >
      <div className="w-full max-w-xl rounded-2xl border border-neutral-800 bg-neutral-950 text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <Radar className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-base">Smart Match Radar</h3>
              <p className="text-xs text-neutral-400">
                Local engine scanning {activeMember.name}&apos;s {balance}-credit wallet &amp; schedule gaps
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900"
            aria-label="Close radar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {scanning ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <div className="relative w-28 h-28 rounded-full border border-emerald-500/40 flex items-center justify-center overflow-hidden">
                <div
                  className="absolute inset-0 animate-radar-sweep"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(16,185,129,0.55) 0deg, rgba(220,38,38,0.2) 55deg, transparent 110deg)',
                  }}
                />
                <div className="w-3 h-3 rounded-full bg-red-500 relative z-10" />
              </div>
              <p className="font-mono text-xs text-emerald-400">
                Scanning open slots &amp; compatibility...
              </p>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="font-bold text-base">No immediate conflict-free matches</p>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                {activeMember.name} may have reached the 3-booking cap or needs more credits. Teach a session on Mentor Desk or cancel an existing booking!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recommendations.map(({ offer, reasons, rating }, idx) => {
                const mentor = state.members.find((m) => m.id === offer.mentorId);
                return (
                  <div
                    key={offer.id}
                    className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-neutral-400">
                        <span className="font-mono text-emerald-400 font-bold">
                          MATCH #{idx + 1}
                        </span>
                        <span>·</span>
                        <span>{offer.category}</span>
                        <span>·</span>
                        <span className="font-mono text-red-400">{offer.creditCost} cr</span>
                      </div>
                      <h4 className="font-bold text-base">{offer.title}</h4>
                      <p className="text-xs text-neutral-300 flex items-center gap-2">
                        <span>{mentor?.name}</span>
                        {rating.average > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3 h-3 fill-red-500 text-red-500" />
                            {rating.average.toFixed(1)}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        {reasons.slice(0, 2).join(' · ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectOffer(offer);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      Book Match
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
