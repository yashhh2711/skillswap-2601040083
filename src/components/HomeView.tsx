import React from 'react';
import { ArrowRight, Award, Calendar, ChevronsRight, Coins, Sparkles } from 'lucide-react';
import { Member } from '../types';
import { getInitials } from '../utils/format';

interface HomeViewProps {
  activeMember: Member;
  memberBalance: number;
  onExploreSkills: () => void;
  onGoToMentorDesk: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  activeMember,
  memberBalance,
  onExploreSkills,
  onGoToMentorDesk,
}) => {
  return (
    <div className="w-full overflow-hidden">
      {/* Seamless Deep-Navy -> Emerald Green -> White Gradient Hero (starts at y=0 behind navbar) */}
      <section
        className="px-6 pb-20 pt-36 text-white sm:px-10 sm:pt-32 lg:px-16"
        style={{
          background:
            'linear-gradient(180deg, #020617 0%, #052e23 44%, #10B981 82%, #F8FAFC 100%)',
        }}
      >
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Breadcrumb + Enrollment Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-100/80">
            <span>SkillSwap / Peer Time-Credit Exchange</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono-num text-[11px] font-bold text-white backdrop-blur-sm">
              <Award className="h-3.5 w-3.5 text-emerald-300" />
              Enrollment No: 2601040083
            </span>
          </div>

          {/* Giant Editorial Headline */}
          <h1 className="animate-reveal-up max-w-4xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl">
            Teach One Hour.
            <br />
            Learn One Hour.
          </h1>

          {/* Meta Row + 1px Divider */}
          <div className="animate-reveal-up delay-100 flex flex-wrap items-center justify-between gap-3 border-b border-white/30 pb-5 text-xs font-semibold uppercase tracking-wider text-emerald-50">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-200" />
              100% Credit-Backed · 10 Starting Credits
            </span>
            <span>14 Curated Skill Offers Live</span>
          </div>
        </div>
      </section>

      {/* Crisp White Editorial Body */}
      <section className="bg-[#F8FAFC] px-6 pb-14 pt-4 text-slate-900 sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12">
          {/* Left Column: Active Member Card & Actions */}
          <aside className="space-y-4 lg:col-span-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm"
                style={{ backgroundColor: activeMember.avatarColor }}
              >
                {getInitials(activeMember.name)}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{activeMember.name}</p>
                <p className="text-xs text-slate-500">{activeMember.tagline}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Live Wallet
              </p>
              <p className="mt-1 font-mono-num text-2xl font-extrabold text-slate-900">
                {memberBalance} <span className="text-xs font-semibold text-slate-500">credits</span>
              </p>
              <button
                type="button"
                onClick={onExploreSkills}
                className="mt-4 flex w-full items-center justify-between rounded-full bg-[#052e23] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600"
              >
                <span>Explore Skills</span>
                <ChevronsRight className="h-4 w-4 text-emerald-300" />
              </button>
              <button
                type="button"
                onClick={onGoToMentorDesk}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700"
              >
                <span>Offer a Skill</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </aside>

          {/* Center Column: Editorial Lead + 3 Steps + 4 Rules */}
          <div className="space-y-8 lg:col-span-7">
            <p className="animate-reveal-up delay-200 font-display text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl">
              SkillSwap replaces money with time credits. Start with 10 credits to book focused
              1-on-1 peer sessions, then teach skills you know to earn credits back — with every
              credit accounted for.
            </p>

            {/* 3-Step Peer Economy Cards */}
            <div className="animate-reveal-up delay-300 grid gap-4 sm:grid-cols-3">
              {[
                {
                  step: 'Step 01',
                  title: 'Pick a Skill',
                  desc: '30 or 60 min live peer slot across 6 categories.',
                },
                {
                  step: 'Step 02',
                  title: 'Hold Credits',
                  desc: '1–5 cr deducted atomically into your ledger.',
                },
                {
                  step: 'Step 03',
                  title: 'Mentor & Earn',
                  desc: 'Payout unlocks once session starts and completes.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-400 hover:shadow-md"
                >
                  <span className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                    {item.step}
                  </span>
                  <h2 className="mt-1 text-sm font-bold text-slate-900">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* 4-Metric Business Rules Strip */}
            <div className="animate-reveal-up delay-400 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-[11px] font-semibold text-emerald-700">Initial Balance</p>
                <p className="mt-1 font-mono-num text-base font-extrabold text-slate-900">
                  10 Credits
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-emerald-700">Session Cost</p>
                <p className="mt-1 font-mono-num text-base font-extrabold text-slate-900">
                  1–5 Credits
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-emerald-700">Active Cap</p>
                <p className="mt-1 font-mono-num text-base font-extrabold text-slate-900">
                  Max 3 Active
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-emerald-700">2-Hour Refund</p>
                <p className="mt-1 font-mono-num text-base font-extrabold text-slate-900">
                  100% · 50%
                </p>
              </div>
            </div>
          </div>

          {/* Right Margin Column: Quick Start Circle */}
          <aside className="flex flex-col items-start gap-3 lg:col-span-2 lg:items-center">
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              SUM UP
            </span>
            <button
              type="button"
              onClick={onExploreSkills}
              title="Jump to Skill Marketplace"
              className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-white text-emerald-600 shadow-sm transition hover:border-emerald-600 hover:bg-emerald-50"
            >
              <Sparkles className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1 font-mono-num text-xs font-bold text-slate-600">
              <Coins className="h-3.5 w-3.5 text-emerald-600" />
              <span>10 cr start</span>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
