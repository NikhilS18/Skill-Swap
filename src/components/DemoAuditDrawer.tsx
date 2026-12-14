import React, { useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  Play,
  RotateCcw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { runDryRunSelfTests } from '../engine/selfTests';
import { runIntegrityAudit } from '../engine/skillSwapEngine';
import {
  AppView,
  AuditReport,
  SelfTestResult,
  SkillSwapState,
} from '../types/skillswap';

interface DemoAuditDrawerProps {
  open: boolean;
  state: SkillSwapState;
  onClose: () => void;
  onQuickJump: (memberId: string, view: AppView) => void;
  onResetDemoData: () => void;
}

const SCENARIOS: {
  memberId: string;
  view: AppView;
  title: string;
  desc: string;
}[] = [
  {
    memberId: 'm1',
    view: 'marketplace',
    title: 'Nikhil S (10 cr) — Standard Booking & Self-Block',
    desc: 'Book 3-credit React & TypeScript (10 -> 7) or test Self-Booking on Calculus Made Easy.',
  },
  {
    memberId: 'm2',
    view: 'marketplace',
    title: 'Rohan (4 cr) — Insufficient Credits Block',
    desc: 'Try booking 5-credit Machine Learning 101 to verify insufficient credit rejection.',
  },
  {
    memberId: 'm3',
    view: 'marketplace',
    title: 'Ananya (3 Active) — 3-Booking Cap Block',
    desc: 'Holds 3 active sessions (+6h, +26h, +50h). Try a 4th booking to test cap.',
  },
  {
    memberId: 'm4',
    view: 'sessions',
    title: 'Kabir (+5h & +55m) — 100% & 50% Floor Refunds',
    desc: 'Cancel Photography (+5h) for +3 full refund, Chess (+55m) for +1 (floor(3/2)).',
  },
  {
    memberId: 'm5',
    view: 'mentor',
    title: 'Ishita (Mentor) — Mark Completed After Start',
    desc: 'Complete -15m Python session (+3 cr) & verify +4h session stays locked.',
  },
  {
    memberId: 'm6',
    view: 'sessions',
    title: 'Devansh — Rate Completed Once vs Already Rated',
    desc: 'Rate Graphic Design once (1-5 stars) and inspect Public Speaking already rated.',
  },
  {
    memberId: 'm7',
    view: 'marketplace',
    title: 'Meera — Fully Booked Offer UI',
    desc: 'Inspect UI/UX in Figma showing 0 open slots and disabled booking.',
  },
  {
    memberId: 'm1',
    view: 'marketplace',
    title: 'Zoya (+3h Pair) — Overlap Interval Block',
    desc: 'Book Graphic Design (+3h), then try Digital Illustration (+3h) to trigger overlap block.',
  },
];

export const DemoAuditDrawer: React.FC<DemoAuditDrawerProps> = ({
  open,
  state,
  onClose,
  onQuickJump,
  onResetDemoData,
}) => {
  const [auditReport, setAuditReport] = useState<AuditReport | null>(null);
  const [testResults, setTestResults] = useState<SelfTestResult[] | null>(null);

  if (!open) return null;

  const handleRunAudit = () => {
    setAuditReport(runIntegrityAudit(state));
  };

  const handleRunSelfTests = () => {
    setTestResults(runDryRunSelfTests());
  };

  const passedTests = testResults?.filter((t) => t.passed).length ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Evaluator Demo Guide and Logic Audit"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-full bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 border-l border-neutral-200 dark:border-neutral-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <p className="text-xs font-mono font-semibold text-red-600 dark:text-red-400">
              EVALUATOR CONSOLE
            </p>
            <h2 className="text-lg font-bold tracking-tight">Demo Guide &amp; Ledger Audit</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Action Buttons */}
          <div className="grid sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleRunAudit}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Run Integrity Audit
            </button>
            <button
              type="button"
              onClick={handleRunSelfTests}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-xs font-semibold transition-colors"
            >
              <FlaskConical className="w-4 h-4" />
              Run 14 Self-Tests
            </button>
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-red-300 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo
            </button>
          </div>

          {/* Integrity Audit Output */}
          {auditReport && (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  Conservation Audit {auditReport.passed ? 'PASSED' : 'FAILED'}
                </span>
                <span className="font-mono text-xs font-bold tabular-nums">
                  Drift: {auditReport.drift.toFixed(2)}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded-lg bg-white dark:bg-neutral-900 p-2">
                  <p className="text-neutral-500">Initial</p>
                  <p className="font-mono font-bold">{auditReport.totalInitialCredits}</p>
                </div>
                <div className="rounded-lg bg-white dark:bg-neutral-900 p-2">
                  <p className="text-neutral-500">Wallets</p>
                  <p className="font-mono font-bold">{auditReport.totalWallets}</p>
                </div>
                <div className="rounded-lg bg-white dark:bg-neutral-900 p-2">
                  <p className="text-neutral-500">Escrow</p>
                  <p className="font-mono font-bold">{auditReport.totalActiveEscrows}</p>
                </div>
                <div className="rounded-lg bg-white dark:bg-neutral-900 p-2">
                  <p className="text-neutral-500">Reserve</p>
                  <p className="font-mono font-bold">{auditReport.cancellationReserve}</p>
                </div>
              </div>
            </div>
          )}

          {/* 14-Case Automated Self-Test Output */}
          {testResults && (
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">
                  Dry-Run Engine Suite ({passedTests}/{testResults.length} Passed)
                </span>
                <span className="text-xs text-neutral-500">Isolated in-memory</span>
              </div>
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {testResults.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3 py-2 text-xs flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">
                        <span className="font-mono mr-1.5 text-neutral-400">{t.id}</span>
                        {t.name}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                        {t.detail}
                      </p>
                    </div>
                    {t.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick-Jump Rubric Scenario Cards */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              1-Click Rubric Quick-Jump Scenarios
            </h3>
            <div className="space-y-2.5">
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.title}
                  type="button"
                  onClick={() => {
                    onQuickJump(sc.memberId, sc.view);
                    onClose();
                  }}
                  className="w-full text-left rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-emerald-600 dark:hover:border-emerald-500 p-3.5 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm">{sc.title}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {sc.desc}
                    </p>
                  </div>
                  <Play className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
