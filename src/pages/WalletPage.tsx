import React, { useMemo, useState } from 'react';
import { Download, Eye, ShieldCheck } from 'lucide-react';
import { CreditXRayModal } from '../components/CreditXRayModal';
import { SkillSwapLogo } from '../components/SkillSwapLogo';
import { TiltCard } from '../components/TiltCard';
import { INITIAL_MEMBER_CREDITS } from '../engine/seedData';
import { getMemberBalance, getMemberLedgerSum } from '../engine/skillSwapEngine';
import { LedgerTransaction, LedgerTxType, SkillSwapState } from '../types/skillswap';
import { exportCsvFile, formatDateTime } from '../utils/formatters';

interface WalletPageProps {
  state: SkillSwapState;
}

export const WalletPage: React.FC<WalletPageProps> = ({ state }) => {
  const [filter, setFilter] = useState<'all' | LedgerTxType>('all');
  const [xrayTx, setXrayTx] = useState<LedgerTransaction | null>(null);

  const member = state.members.find((m) => m.id === state.activeMemberId)!;
  const balance = getMemberBalance(state, member.id);
  const ledgerSum = getMemberLedgerSum(state, member.id);

  const memberLedger = useMemo(() => {
    return state.ledger
      .filter((tx) => tx.memberId === member.id)
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [state.ledger, member.id]);

  const filteredLedger = useMemo(() => {
    if (filter === 'all') return memberLedger;
    return memberLedger.filter((tx) => tx.type === filter);
  }, [memberLedger, filter]);

  const totalEarned = memberLedger
    .filter((tx) => tx.type === 'earning')
    .reduce((a, b) => a + b.amount, 0);
  const totalRefunded = memberLedger
    .filter((tx) => tx.type === 'refund')
    .reduce((a, b) => a + b.amount, 0);
  const totalSpent = memberLedger
    .filter((tx) => tx.type === 'booking')
    .reduce((a, b) => a + Math.abs(b.amount), 0);
  const activeEscrow = state.bookings
    .filter((b) => b.learnerId === member.id && b.status === 'Booked')
    .reduce((a, b) => a + b.creditCost, 0);

  const handleExportCsv = () => {
    const rows = [
      ['Transaction ID', 'Timestamp', 'Type', 'Amount', 'Booking ID', 'Skill', 'Note'],
      ...memberLedger.map((tx) => [
        tx.id,
        new Date(tx.timestamp).toISOString(),
        tx.type,
        String(tx.amount),
        tx.bookingId,
        tx.skillTitle,
        tx.note,
      ]),
    ];
    exportCsvFile(`skillswap-ledger-${member.name.toLowerCase().replace(/\s+/g, '-')}.csv`, rows);
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Time Vault
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
            Credit Wallet &amp; Ledger
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Click any transaction row to inspect its Credit Journey X-Ray.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-emerald-600 text-xs font-semibold transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          Export Ledger CSV
        </button>
      </div>

      {/* Top Split: 3D Holographic Card + Mathematical Guarantee */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5">
          <TiltCard className="h-full rounded-2xl bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-white p-6 sm:p-7 border border-neutral-800 shadow-2xl flex flex-col justify-between min-h-[230px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <SkillSwapLogo size={28} />
                <span className="font-display font-bold text-sm tracking-tight">
                  SkillSwap Time Vault
                </span>
              </div>
              <span className="font-mono text-xs text-emerald-400">ESCROW PROTECTED</span>
            </div>

            <div className="my-6">
              <p className="text-xs text-neutral-400">Available Time Balance</p>
              <p className="font-mono text-4xl sm:text-5xl font-bold tabular-nums mt-1">
                {balance}{' '}
                <span className="text-base font-medium text-neutral-400">Credits</span>
              </p>
            </div>

            <div className="flex items-center justify-between text-xs border-t border-neutral-800 pt-4">
              <div>
                <p className="text-neutral-400">Account Holder</p>
                <p className="font-semibold text-sm">{member.name}</p>
              </div>
              <div className="text-right">
                <p className="text-neutral-400">Active Escrow</p>
                <p className="font-mono font-bold text-red-400 tabular-nums">
                  {activeEscrow} cr locked
                </p>
              </div>
            </div>
          </TiltCard>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Mathematical Conservation Guarantee
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Wallet balances are never stored mutably—they are computed directly from the signed ledger.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
              0.00 DRIFT
            </span>
          </div>

          {/* Live Equation */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Starting Grant</p>
              <p className="font-mono text-xl font-bold tabular-nums mt-0.5">
                {INITIAL_MEMBER_CREDITS}
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Signed Ledger Sum</p>
              <p
                className={`font-mono text-xl font-bold tabular-nums mt-0.5 ${
                  ledgerSum >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {ledgerSum >= 0 ? `+${ledgerSum}` : ledgerSum}
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Current Balance</p>
              <p className="font-mono text-xl font-bold tabular-nums mt-0.5">{balance}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-sm pt-1">
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Earned Mentoring</p>
              <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +{totalEarned} cr
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Refunds Credited</p>
              <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +{totalRefunded} cr
              </p>
            </div>
            <div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Booked Outflow</p>
              <p className="font-mono font-bold text-red-600 dark:text-red-400 tabular-nums">
                -{totalSpent} cr
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ledger Filters + Table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
            {(['all', 'booking', 'refund', 'earning'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
            {filteredLedger.length} entries
          </span>
        </div>

        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
          {filteredLedger.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No ledger transactions in this filter yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
                    <th className="py-3 px-4 font-semibold">Tx ID</th>
                    <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
                    <th className="py-3 px-4 font-semibold">Type</th>
                    <th className="py-3 px-4 font-semibold">Related Skill</th>
                    <th className="py-3 px-4 font-semibold">Booking ID</th>
                    <th className="py-3 px-4 font-semibold text-right">Amount</th>
                    <th className="py-3 px-4 font-semibold text-right">X-Ray</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {filteredLedger.map((tx) => (
                    <tr
                      key={tx.id}
                      onClick={() => setXrayTx(tx)}
                      className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs">{tx.id}</td>
                      <td className="py-3 px-4 text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                        {formatDateTime(tx.timestamp)}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold capitalize">{tx.type}</td>
                      <td className="py-3 px-4 font-medium">{tx.skillTitle}</td>
                      <td className="py-3 px-4 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                        {tx.bookingId}
                      </td>
                      <td
                        className={`py-3 px-4 font-mono font-bold text-right tabular-nums ${
                          tx.amount > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : tx.amount < 0
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-neutral-500'
                        }`}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setXrayTx(tx);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <CreditXRayModal tx={xrayTx} state={state} onClose={() => setXrayTx(null)} />
    </div>
  );
};
