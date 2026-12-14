import React from 'react';
import {
  Briefcase,
  CalendarCheck,
  Coins,
  Home,
  Leaf,
  Moon,
  RotateCcw,
  Store,
  Sun,
} from 'lucide-react';
import { Member } from '../types';
import { getInitials } from '../utils/format';

export type ActiveTab = 'home' | 'marketplace' | 'wallet' | 'sessions' | 'mentor';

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
    { id: 'home', label: 'Home', icon: <Home className="h-4 w-4" /> },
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
    <header
      className={`z-40 w-full ${
        activeTab === 'home'
          ? 'absolute inset-x-0 top-0 bg-transparent'
          : 'ss-glass-nav sm:sticky sm:top-0'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Brand + Subtitle + Enrollment Badge */}
        <button
          type="button"
          onClick={() => onTabChange('home')}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`font-display text-lg font-extrabold tracking-tight ${
                  activeTab === 'home' ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                SkillSwap
              </span>
              <span
                className={`hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono-num text-[11px] font-semibold sm:inline-flex ${
                  activeTab === 'home' ? 'text-emerald-300' : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                Enrollment: 2601040083
              </span>
            </div>
            <p className={`text-xs ${activeTab === 'home' ? 'text-slate-400' : 'text-slate-500 dark:text-[#94A3B8]'}`}>
              Mindful Peer Skill Exchange
            </p>
          </div>
        </button>

        {/* Center: Pill Navigation Tabs */}
        <nav className="flex flex-wrap items-center gap-2" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
                    : activeTab === 'home'
                    ? 'border border-white/15 text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300'
                    : 'border border-slate-300 text-slate-700 hover:border-emerald-500/50 hover:text-emerald-600 dark:border-slate-700/80 dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:text-emerald-300'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono-num text-[11px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-emerald-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: User Profile Pill, Credit Badge, Theme Toggle, Reset Demo */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="ss-surface flex items-center gap-2 rounded-full py-1 pl-1.5 pr-3">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: activeMember.avatarColor }}
            >
              {getInitials(activeMember.name)}
            </span>
            <label htmlFor="member-switcher" className="sr-only">
              Switch demo member
            </label>
            <select
              id="member-switcher"
              value={activeMember.id}
              onChange={(e) => onSelectMember(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none dark:text-slate-100"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id} className="dark:bg-[#0F172A]">
                  {m.name} ({getBalance(m.id)} cr)
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => onTabChange('wallet')}
            title="View Credit Wallet"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            <Coins className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
            <span className="font-mono-num">{balance} cr</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark mode"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="ss-surface flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:border-emerald-500/50 dark:text-slate-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            title="Restore initial demo data"
            className="ss-surface inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/50 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
