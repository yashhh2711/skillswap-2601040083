import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Coins,
  Download,
  RefreshCw,
} from 'lucide-react';
import { LedgerEntry, Member } from '../types';
import { formatDateTime } from '../utils/format';

interface WalletViewProps {
  member: Member;
  balance: number;
  ledger: LedgerEntry[];
}

export const WalletView: React.FC<WalletViewProps> = ({ member, balance, ledger }) => {
  const ledgerSum = ledger.reduce((sum, entry) => sum + entry.amount, 0);
  const totalSpent = ledger
    .filter((e) => e.type === 'booking')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);
  const totalRefunded = ledger
    .filter((e) => e.type === 'refund')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalEarned = ledger
    .filter((e) => e.type === 'earning')
    .reduce((sum, e) => sum + e.amount, 0);

  const isReconciled = member.startingCredits + ledgerSum === balance;
  const maxBar = Math.max(1, totalSpent, totalRefunded, totalEarned, member.startingCredits);

  const handleExportCsv = () => {
    const header = ['Transaction ID', 'Date', 'Type', 'Booking ID', 'Skill', 'Note', 'Amount'];
    const rows = ledger.map((e) => [
      e.id,
      new Date(e.createdAt).toISOString(),
      e.type,
      e.bookingId,
      `"${e.skillTitle.replace(/"/g, '""')}"`,
      `"${e.note.replace(/"/g, '""')}"`,
      String(e.amount),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillswap-ledger-${member.name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const typeBadge = (type: LedgerEntry['type']) => {
    if (type === 'booking') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
          <ArrowUpRight className="h-3 w-3" />
          Booking
        </span>
      );
    }
    if (type === 'refund') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
          <RefreshCw className="h-3 w-3" />
          Refund
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
        <ArrowDownLeft className="h-3 w-3" />
        Earning
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ss-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Current Balance
            </span>
            <Coins className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono-num text-3xl font-extrabold text-slate-900 dark:text-white">
            {balance} <span className="text-sm font-semibold text-slate-500 dark:text-[#94A3B8]">credits</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            Started with {member.startingCredits} credits
          </p>
        </div>

        <div className="ss-card rounded-2xl p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
            Credits Spent
          </span>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            -{totalSpent}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">Across session bookings</p>
        </div>

        <div className="ss-card rounded-2xl p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
            Refunds Received
          </span>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            +{totalRefunded}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">2-hour cancellation policy</p>
        </div>

        <div className="ss-card rounded-2xl p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
            Mentor Earnings
          </span>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            +{totalEarned}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">Credited on completion</p>
        </div>
      </div>

      {/* Credit Flow Chart */}
      <section className="ss-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Credit Flow Overview</h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
            {ledger.length} ledger event{ledger.length === 1 ? '' : 's'}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { label: 'Starting', value: member.startingCredits, color: 'bg-emerald-500' },
            { label: 'Spent', value: totalSpent, color: 'bg-rose-500' },
            { label: 'Refunded', value: totalRefunded, color: 'bg-amber-500' },
            { label: 'Earned', value: totalEarned, color: 'bg-teal-400' },
          ].map((bar) => (
            <div key={bar.label} className="ss-surface rounded-xl p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">{bar.label}</span>
                <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {bar.value} cr
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full ${bar.color} transition-all duration-300`}
                  style={{ width: `${Math.round((bar.value / maxBar) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reconciliation Proof */}
      <div className="ss-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-emerald-500/30 px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
          <span>
            <strong>Ledger Reconciliation:</strong>{' '}
            <span className="font-mono-num">
              Starting ({member.startingCredits}) + Ledger Sum (
              {ledgerSum >= 0 ? `+${ledgerSum}` : ledgerSum}) = {balance} credits
            </span>{' '}
            {isReconciled ? '· Verified' : '· Mismatch'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={ledger.length === 0}
          className="ss-surface inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:border-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
        >
          <Download className="h-3.5 w-3.5" />
          Export Ledger CSV
        </button>
      </div>

      {/* Complete Credit Ledger */}
      <section className="ss-card overflow-hidden rounded-2xl">
        <div className="border-b border-slate-200/70 px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Complete Credit Ledger — {member.name}
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Every booking deduction, cancellation refund, and mentor completion earning.
          </p>
        </div>

        {ledger.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-[#94A3B8]">
            No transactions yet. Book a session in the Marketplace or complete a teaching session to see ledger entries here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100/70 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900/70 dark:text-[#94A3B8]">
                <tr>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Type</th>
                  <th className="px-6 py-3 font-semibold">Session &amp; Note</th>
                  <th className="px-6 py-3 font-semibold">Booking ID</th>
                  <th className="px-6 py-3 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                {ledger.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                  >
                    <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5">{typeBadge(entry.type)}</td>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {entry.skillTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-[#94A3B8]">{entry.note}</p>
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 font-mono-num text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {entry.bookingId}
                    </td>
                    <td
                      className={`whitespace-nowrap px-6 py-3.5 text-right font-mono-num font-bold ${
                        entry.amount > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : entry.amount < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500'
                      }`}
                    >
                      {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
