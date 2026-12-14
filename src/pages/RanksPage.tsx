import React, { useMemo } from 'react';
import { Award, CheckCircle2, Gamepad2, Star, Trophy } from 'lucide-react';
import { getMentorStats, runIntegrityAudit } from '../engine/skillSwapEngine';
import { Member, SkillSwapState } from '../types/skillswap';

interface RanksPageProps {
  state: SkillSwapState;
  onInspectMentor: (mentor: Member) => void;
}

export const RanksPage: React.FC<RanksPageProps> = ({ state, onInspectMentor }) => {
  const rankedMentors = useMemo(() => {
    return state.members
      .map((member) => {
        const stats = getMentorStats(state, member.id);
        return { member, stats };
      })
      .sort((a, b) => {
        if (b.stats.completedCount !== a.stats.completedCount) {
          return b.stats.completedCount - a.stats.completedCount;
        }
        if (b.stats.averageRating !== a.stats.averageRating) {
          return b.stats.averageRating - a.stats.averageRating;
        }
        return b.stats.creditsEarned - a.stats.creditsEarned;
      });
  }, [state]);

  const activeMember = state.members.find((m) => m.id === state.activeMemberId)!;
  const activeAudit = useMemo(() => runIntegrityAudit(state), [state]);
  const activeBookingsTotal = state.bookings.filter(
    (b) => b.learnerId === activeMember.id
  ).length;
  const activeBookedNow = state.bookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'Booked'
  ).length;

  const activityBadges = [
    {
      name: 'First Booking',
      desc: 'Book or complete your first peer exchange session.',
      unlocked: activeBookingsTotal >= 1,
    },
    {
      name: '3-Session Streak',
      desc: 'Hold 3 active or completed learning sessions.',
      unlocked: activeBookingsTotal >= 3 || activeBookedNow >= 3,
    },
    {
      name: 'Zero-Drift Auditor',
      desc: 'Maintain 0.00 ledger drift across all member accounts.',
      unlocked: activeAudit.passed,
    },
    {
      name: 'Arcade Ace',
      desc: 'Score 200+ Gamer XP in Skill Rush (type PLAY).',
      unlocked: activeMember.gamerXp >= 200,
    },
  ];

  return (
    <div className="space-y-10 pb-16">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
          Verified Rankings
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
          Top Mentors &amp; Achievement Badges
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Mentors are ranked strictly by actual completed teaching sessions, then average rating and credits earned.
        </p>
      </div>

      {/* Top 3 Podium */}
      <div className="grid md:grid-cols-3 gap-5">
        {rankedMentors.slice(0, 3).map(({ member, stats }, index) => (
          <button
            key={member.id}
            type="button"
            onClick={() => onInspectMentor(member)}
            className="text-left rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 hover:border-emerald-600 dark:hover:border-emerald-500 transition-colors space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400">
                RANK #{index + 1}
              </span>
              <Trophy
                className={`w-5 h-5 ${
                  index === 0
                    ? 'text-red-600 dark:text-red-400'
                    : index === 1
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-neutral-400'
                }`}
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-neutral-900 dark:bg-neutral-800 text-white font-bold flex items-center justify-center">
                {member.avatarInitials}
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-base truncate">{member.name}</h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                  {member.role}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs">
              <div>
                <p className="text-neutral-500 dark:text-neutral-400">Completed</p>
                <p className="font-mono font-bold text-sm tabular-nums">
                  {stats.completedCount}
                </p>
              </div>
              <div>
                <p className="text-neutral-500 dark:text-neutral-400">Rating</p>
                <p className="font-mono font-bold text-sm tabular-nums flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                  {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '—'}
                </p>
              </div>
              <div>
                <p className="text-neutral-500 dark:text-neutral-400">Earned</p>
                <p className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">
                  +{stats.creditsEarned}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Full Leaderboard Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
                <th className="py-3 px-4 font-semibold">#</th>
                <th className="py-3 px-4 font-semibold">Mentor</th>
                <th className="py-3 px-4 font-semibold text-right">Completed Taught</th>
                <th className="py-3 px-4 font-semibold text-right">Avg Rating</th>
                <th className="py-3 px-4 font-semibold text-right">Credits Earned</th>
                <th className="py-3 px-4 font-semibold text-right">Arcade XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {rankedMentors.map(({ member, stats }, i) => (
                <tr
                  key={member.id}
                  onClick={() => onInspectMentor(member)}
                  className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-xs font-bold">{i + 1}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{member.role}</p>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold tabular-nums">
                    {stats.completedCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)} (${stats.reviewCount})` : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    +{stats.creditsEarned}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-neutral-500 tabular-nums">
                    {member.gamerXp} XP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Badges for Active Member */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            {activeMember.name}&apos;s Activity Badges
          </h2>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-neutral-500 dark:text-neutral-400">
            <Gamepad2 className="w-4 h-4 text-red-500" />
            {activeMember.gamerXp} Gamer XP
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {activityBadges.map((badge) => (
            <div
              key={badge.name}
              className={`rounded-2xl border p-4 space-y-2 ${
                badge.unlocked
                  ? 'border-emerald-500/50 bg-emerald-50/50 dark:bg-emerald-950/20'
                  : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{badge.name}</span>
                {badge.unlocked && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">{badge.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
