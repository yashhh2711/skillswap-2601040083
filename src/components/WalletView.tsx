import React from 'react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Coins, Download, RefreshCw } from 'lucide-react';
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
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          <ArrowUpRight className="h-3 w-3" />
          Booking
        </span>
      );
    }
    if (type === 'refund') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <RefreshCw className="h-3 w-3" />
          Refund
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
        <ArrowDownLeft className="h-3 w-3" />
        Earning
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Wallet Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm dark:border-amber-500/30 dark:from-amber-950/30 dark:to-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Current Balance
            </span>
            <Coins className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 font-mono-num text-3xl font-extrabold text-slate-900 dark:text-white">
            {balance} <span className="text-sm font-semibold text-slate-500">credits</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Started with {member.startingCredits} credits
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Credits Spent
          </span>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            -{totalSpent}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across session bookings
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Refunds Received
          </span>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            +{totalRefunded}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            2-hour cancellation policy
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Mentor Earnings
          </span>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            +{totalEarned}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Credited on session completion
          </p>
        </div>
      </div>

      {/* Reconciliation Proof Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-5 py-3.5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <div className="flex items-center gap-2.5 text-sm text-emerald-900 dark:text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>
            <strong>Ledger Reconciliation:</strong>{' '}
            <span className="font-mono-num">
              Starting ({member.startingCredits}) + Ledger Sum ({ledgerSum >= 0 ? `+${ledgerSum}` : ledgerSum}) = {balance} credits
            </span>{' '}
            {isReconciled ? '· Verified' : '· Mismatch'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={ledger.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500/40 dark:bg-slate-900 dark:text-emerald-300"
        >
          <Download className="h-3.5 w-3.5" />
          Export Ledger CSV
        </button>
      </div>

      {/* Transaction Ledger */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Complete Credit Ledger — {member.name}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Every booking deduction, cancellation refund, and mentor completion earning.
          </p>
        </div>

        {ledger.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions yet. Book a session in the Marketplace or complete a teaching session to see ledger entries here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Type</th>
                  <th className="px-6 py-3 font-semibold">Session &amp; Note</th>
                  <th className="px-6 py-3 font-semibold">Booking ID</th>
                  <th className="px-6 py-3 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ledger.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5">{typeBadge(entry.type)}</td>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {entry.skillTitle}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{entry.note}</p>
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
