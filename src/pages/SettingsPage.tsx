import React, { useState } from 'react';
import { Moon, RotateCcw, Save, Sun, Volume2, VolumeX } from 'lucide-react';
import { getMemberBalance } from '../engine/skillSwapEngine';
import { SkillSwapState } from '../types/skillswap';

interface SettingsPageProps {
  state: SkillSwapState;
  onUpdateRollNumber: (roll: string) => void;
  onToggleTheme: (theme: 'light' | 'dark') => void;
  onToggleSound: (enabled: boolean) => void;
  onSwitchMember: (memberId: string) => void;
  onResetDemoData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  state,
  onUpdateRollNumber,
  onToggleTheme,
  onToggleSound,
  onSwitchMember,
  onResetDemoData,
}) => {
  const [rollInput, setRollInput] = useState(state.rollNumber);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-8 pb-16 max-w-3xl">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
          Workspace Settings
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
          Compliance, Theme &amp; Member Controls
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          All preferences and ledger records persist automatically in browser localStorage.
        </p>
      </div>

      {/* Roll Number Setting */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold">Pinned Top Box Roll Number</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Displayed prominently at the very top of the landing page for competition compliance.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={rollInput}
            onChange={(e) => setRollInput(e.target.value)}
            placeholder="e.g., 2601010042"
            aria-label="Roll Number"
            className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          <button
            type="button"
            onClick={() => onUpdateRollNumber(rollInput)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            Save Roll Number
          </button>
        </div>
      </div>

      {/* Theme & Sound */}
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-4">
          <h2 className="text-base font-bold">Visual Theme</h2>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                state.theme === 'light'
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <Sun className="w-4 h-4" />
              Light Mode
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                state.theme === 'dark'
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <Moon className="w-4 h-4" />
              Dark Mode
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-4">
          <h2 className="text-base font-bold">Web Audio Synthesizer</h2>
          <button
            type="button"
            onClick={() => onToggleSound(!state.soundEnabled)}
            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold transition-colors ${
              state.soundEnabled
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-neutral-200 dark:border-neutral-800'
            }`}
          >
            {state.soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4" />
                Audio Effects Enabled
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                Audio Muted
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active Member Switcher */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 space-y-4">
        <h2 className="text-base font-bold">Active Demo Member</h2>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {state.members.map((m) => {
            const active = m.id === state.activeMemberId;
            const bal = getMemberBalance(state, m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSwitchMember(m.id)}
                className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-colors ${
                  active
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{m.name}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                    {m.role}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400 shrink-0 ml-2 tabular-nums">
                  {bal} cr
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset Demo Data */}
      <div className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-neutral-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-red-600 dark:text-red-400">
            Reset Demo Snapshot
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Regenerates all 8 demo members, 16 offers, and fresh relative timestamps from current system time.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Demo Data
        </button>
      </div>

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold">Reset all SkillSwap data?</h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              This will restore fresh timestamps (`T0 = Date.now()`) while keeping your Roll Number and theme.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-200 dark:border-neutral-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white"
              >
                Yes, Reset Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
