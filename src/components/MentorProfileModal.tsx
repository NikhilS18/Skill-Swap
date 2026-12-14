import React from 'react';
import { Award, BookOpen, Star, X } from 'lucide-react';
import { getMentorStats } from '../engine/skillSwapEngine';
import { Member, SkillOffer, SkillSwapState } from '../types/skillswap';
import { formatDateTime } from '../utils/formatters';

interface MentorProfileModalProps {
  mentor: Member | null;
  state: SkillSwapState;
  onClose: () => void;
  onSelectOffer: (offer: SkillOffer) => void;
}

export const MentorProfileModal: React.FC<MentorProfileModalProps> = ({
  mentor,
  state,
  onClose,
  onSelectOffer,
}) => {
  if (!mentor) return null;

  const stats = getMentorStats(state, mentor.id);
  const mentorOffers = state.offers.filter((o) => o.mentorId === mentor.id);
  const reviews = state.ratings
    .filter((r) => r.mentorId === mentor.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${mentor.name} mentor profile`}
    >
      <div className="w-full max-w-2xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between px-6 py-5 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-neutral-900 dark:bg-neutral-800 text-white font-display font-bold flex items-center justify-center text-base">
              {mentor.avatarInitials}
            </div>
            <div>
              <h3 className="text-lg font-bold tracking-tight">{mentor.name}</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">{mentor.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            aria-label="Close mentor profile"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {mentor.bio}
          </p>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-3.5">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Completed Sessions</p>
              <p className="font-mono text-xl font-bold tabular-nums mt-1">
                {stats.completedCount}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-3.5">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Mentor Rating</p>
              <p className="font-mono text-xl font-bold tabular-nums mt-1 flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-red-500 text-red-500" />
                {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : 'New'}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-3.5">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Credits Earned</p>
              <p className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
                +{stats.creditsEarned}
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2.5 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Skill Offers ({mentorOffers.length})
            </h4>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {mentorOffers.map((offer) => (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectOffer(offer);
                  }}
                  className="text-left rounded-xl border border-neutral-200 dark:border-neutral-800 p-3.5 hover:border-emerald-600 dark:hover:border-emerald-500 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm truncate">{offer.title}</span>
                    <span className="font-mono text-xs font-semibold text-red-600 dark:text-red-400 shrink-0">
                      {offer.creditCost} cr
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {offer.category} · {offer.level} · {offer.durationMins}m
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2.5 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" /> Verified Learner Reviews ({reviews.length})
            </h4>
            {reviews.length === 0 ? (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No completed session reviews yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {reviews.map((rev) => {
                  const reviewer = state.members.find((m) => m.id === rev.learnerId);
                  const offer = state.offers.find((o) => o.id === rev.offerId);
                  return (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                        <span>
                          <strong className="text-neutral-900 dark:text-white">
                            {reviewer?.name ?? 'Member'}
                          </strong>{' '}
                          on {offer?.title}
                        </span>
                        <span>{formatDateTime(rev.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              idx < rev.stars
                                ? 'fill-red-500 text-red-500'
                                : 'text-neutral-300 dark:text-neutral-700'
                            }`}
                          />
                        ))}
                      </div>
                      {rev.comment && (
                        <p className="text-sm text-neutral-700 dark:text-neutral-300 mt-1.5">
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
