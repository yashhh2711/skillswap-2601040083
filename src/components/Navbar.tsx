import React from 'react';
import {
  BookOpen,
  CalendarCheck,
  Coins,
  Moon,
  RotateCcw,
  Store,
  Sun,
  Users,
  Briefcase,
} from 'lucide-react';
import { Member } from '../types';

export type ActiveTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  members: Member[];
  activeMember: Member;
  getBalance: (memberId: string) => number;
  onSelectMember: (memberId: string) => void;
  onResetDemo: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  activeBookingsCount: number;
  pendingMentorCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  members,
  activeMember,
  getBalance,
  onSelectMember,
  onResetDemo,
  theme,
  onToggleTheme,
  activeBookingsCount,
  pendingMentorCount,
}) => {
  const balance = getBalance(activeMember.id);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'marketplace', label: 'Marketplace', icon: <Store className="h-4 w-4" /> },
    { id: 'wallet', label: 'Wallet', icon: <Coins className="h-4 w-4" /> },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: <CalendarCheck className="h-4 w-4" />,
      badge: activeBookingsCount > 0 ? activeBookingsCount : undefined,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: <Briefcase className="h-4 w-4" />,
      badge: pendingMentorCount > 0 ? pendingMentorCount : undefined,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand + Enrollment Badge + Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onTabChange('marketplace')}
              className="flex items-center gap-2.5 text-left focus:outline-none"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-sm">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                    SkillSwap
                  </span>
                  <span className="hidden rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-mono-num text-[11px] font-semibold text-indigo-700 sm:inline-flex dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                    Enrollment: 2601040083
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Peer Skill Exchange &amp; Time-Credit Platform
                </p>
              </div>
            </button>
          </div>

          {/* Right Controls: Member Switcher, Live Balance, Theme, Reset */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900">
              <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <label htmlFor="member-switcher" className="sr-only">
                Switch demo member
              </label>
              <select
                id="member-switcher"
                value={activeMember.id}
                onChange={(e) => onSelectMember(e.target.value)}
                className="bg-transparent text-sm font-semibold text-slate-800 focus:outline-none dark:text-slate-100"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id} className="dark:bg-slate-900">
                    {m.name} ({getBalance(m.id)} cr)
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => onTabChange('wallet')}
              title="View Credit Wallet"
              className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20"
            >
              <Coins className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="font-mono-num">{balance}</span>
              <span className="text-xs font-medium">credits</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark mode"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onResetDemo}
              title="Restore initial demo data"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="-mb-px flex flex-wrap gap-1 pb-0.5" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono-num text-[11px] font-bold ${
                      isActive
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
