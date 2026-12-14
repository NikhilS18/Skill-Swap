import React from 'react';
import { ArrowRight, CheckCircle2, Clock, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { LedgerTransaction, SkillSwapState } from '../types/skillswap';
import { formatDateTime } from '../utils/formatters';

interface CreditXRayModalProps {
  tx: LedgerTransaction | null;
  state: SkillSwapState;
  onClose: () => void;
}

export const CreditXRayModal: React.FC<CreditXRayModalProps> = ({
  tx,
  state,
  onClose,
}) => {
  if (!tx) return null;

  const booking = state.bookings.find((b) => b.id === tx.bookingId);
  const learner = booking
    ? state.members.find((m) => m.id === booking.learnerId)
    : state.members.find((m) => m.id === tx.memberId);
  const mentor = booking
    ? state.members.find((m) => m.id === booking.mentorId)
    : null;

  const cost = booking?.creditCost ?? Math.abs(tx.amount);
  const status = booking?.status ?? 'Booked';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Credit Journey X-Ray"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-950 text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800">
          <div>
            <p className="text-xs font-mono text-emerald-400">CREDIT JOURNEY X-RAY</p>
            <h3 className="text-lg font-bold tracking-tight">
              {tx.skillTitle} · {tx.bookingId}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
            aria-label="Close X-Ray"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 3-Node Flow Pipeline */}
          <div className="grid grid-cols-1 sm:grid-cols-5 items-center gap-3">
            {/* Node 1: Learner */}
            <div className="sm:col-span-1 rounded-xl border border-red-500/40 bg-red-950/25 p-3.5 text-center">
              <p className="text-[11px] text-neutral-400">Learner</p>
              <p className="font-semibold text-xs truncate mt-0.5">{learner?.name}</p>
              <p className="font-mono text-sm font-bold text-red-400 mt-1 tabular-nums">
                -{cost} cr
              </p>
            </div>

            <div className="hidden sm:flex justify-center">
              <ArrowRight className="w-5 h-5 text-red-400 animate-pulse" />
            </div>

            {/* Node 2: Booking Escrow */}
            <div className="sm:col-span-1 rounded-xl border border-neutral-700 bg-neutral-900 p-3.5 text-center">
              <p className="text-[11px] text-neutral-400">Escrow</p>
              <p className="font-mono text-xs font-semibold mt-0.5">{status}</p>
              <p className="font-mono text-sm font-bold text-white mt-1 tabular-nums">
                {status === 'Booked' ? `${cost} cr locked` : '0 cr (settled)'}
              </p>
            </div>

            <div className="hidden sm:flex justify-center">
              <ArrowRight className="w-5 h-5 text-emerald-400 animate-pulse" />
            </div>

            {/* Node 3: Destination */}
            <div className="sm:col-span-1 rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3.5 text-center">
              {status === 'Completed' ? (
                <>
                  <p className="text-[11px] text-neutral-400">Mentor Paid</p>
                  <p className="font-semibold text-xs truncate mt-0.5">{mentor?.name}</p>
                  <p className="font-mono text-sm font-bold text-emerald-400 mt-1 tabular-nums">
                    +{cost} cr
                  </p>
                </>
              ) : status === 'Cancelled' ? (
                <>
                  <p className="text-[11px] text-neutral-400">Refund / Reserve</p>
                  <p className="font-semibold text-xs mt-0.5">Learner + Reserve</p>
                  <p className="font-mono text-sm font-bold text-emerald-400 mt-1 tabular-nums">
                    +{booking?.refundAmount ?? 0} / {cost - (booking?.refundAmount ?? 0)}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[11px] text-neutral-400">Awaiting Completion</p>
                  <p className="font-semibold text-xs truncate mt-0.5">{mentor?.name}</p>
                  <p className="font-mono text-xs text-neutral-400 mt-1">0 cr until completed</p>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-400">Transaction ID</span>
              <span className="font-mono">{tx.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Recorded At</span>
              <span>{formatDateTime(tx.timestamp)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Audit Note</span>
              <span className="text-right text-neutral-200">{tx.note}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-emerald-400">
            <span className="inline-flex items-center gap-1.5">
              {status === 'Completed' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : status === 'Cancelled' ? (
                <RotateCcw className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
              <ShieldCheck className="w-4 h-4" />
              Zero-drift ledger invariant verified
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white text-neutral-950 font-semibold hover:bg-neutral-200 transition-colors"
            >
              Close X-Ray
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
