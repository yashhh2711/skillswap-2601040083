import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getActiveBookingsForLearner,
  getMemberBalance,
  getMemberLedger,
  getRecommendedOffers,
  getTopMentors,
  rateBooking,
  setActiveMember,
} from './engine/skillswapEngine';
import {
  loadPersistedState,
  loadTheme,
  resetPersistedState,
  savePersistedState,
  saveTheme,
} from './storage/persistence';
import { SessionDuration, SkillCategory, SkillLevel, SkillOffer, SkillSwapState } from './types';
import { ActiveTab, Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { MarketplaceView } from './components/MarketplaceView';
import { WalletView } from './components/WalletView';
import { MySessionsView } from './components/MySessionsView';
import { MentorDeskView } from './components/MentorDeskView';
import { BookingModal } from './components/BookingModal';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

export function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadPersistedState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  useEffect(() => {
    saveTheme(theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  };

  const activeMember = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0],
    [state.members, state.activeMemberId],
  );

  const memberBalance = getMemberBalance(state, activeMember.id);
  const memberLedger = useMemo(
    () => getMemberLedger(state, activeMember.id),
    [state, activeMember.id],
  );
  const activeBookings = useMemo(
    () => getActiveBookingsForLearner(state, activeMember.id),
    [state, activeMember.id],
  );
  const learnerBookings = useMemo(
    () => state.bookings.filter((b) => b.learnerId === activeMember.id),
    [state.bookings, activeMember.id],
  );
  const mentorBookings = useMemo(
    () => state.bookings.filter((b) => b.mentorId === activeMember.id),
    [state.bookings, activeMember.id],
  );
  const pendingMentorCount = useMemo(
    () => mentorBookings.filter((b) => b.status === 'Booked').length,
    [mentorBookings],
  );

  const recommendedOffers = useMemo(
    () => getRecommendedOffers(state, activeMember.id),
    [state, activeMember.id],
  );
  const topMentors = useMemo(() => getTopMentors(state), [state]);

  const selectedOffer: SkillOffer | null = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId) ?? null,
    [state.offers, selectedOfferId],
  );

  const handleSelectMember = (memberId: string) => {
    const res = setActiveMember(state, memberId);
    if (!res.ok) {
      showToast('error', res.error);
      return;
    }
    setState(res.state);
    setSelectedOfferId(null);
    const nextMember = res.state.members.find((m) => m.id === memberId);
    if (nextMember) {
      showToast('success', `Switched demo member to ${nextMember.name}.`);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetPersistedState();
    setState(fresh);
    setSelectedOfferId(null);
    setActiveTab('marketplace');
    showToast('success', 'Demo data restored to initial state.');
  };

  const handleConfirmBooking = (slotId: string) => {
    if (!selectedOffer) {
      return { ok: false as const, error: 'No offer selected.' };
    }
    const res = bookSession(state, {
      learnerId: activeMember.id,
      offerId: selectedOffer.id,
      slotId,
    });
    if (!res.ok) {
      return { ok: false as const, error: res.error };
    }
    setState(res.state);
    showToast('success', `Session booked! Booking ID: ${res.booking.id}`);
    return { ok: true as const, booking: res.booking };
  };

  const handleCancelBooking = (bookingId: string) => {
    const res = cancelBooking(state, { bookingId, actorId: activeMember.id });
    if (!res.ok) {
      showToast('error', res.error);
      return;
    }
    setState(res.state);
    showToast(
      'success',
      `Booking ${bookingId} cancelled. ${res.refundAmount} credit${
        res.refundAmount === 1 ? '' : 's'
      } refunded (${res.isFullRefund ? 'full refund ≥ 2h' : '50% rounded down < 2h'}) and slot reopened.`,
    );
  };

  const handleRateBooking = (bookingId: string, score: number) => {
    const res = rateBooking(state, { bookingId, actorId: activeMember.id, score });
    if (!res.ok) {
      showToast('error', res.error);
      return;
    }
    setState(res.state);
    showToast('success', `Thanks! Submitted ${score}/5 rating for ${bookingId}.`);
  };

  const handleCreateOffer = (payload: {
    title: string;
    description: string;
    category: SkillCategory;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    slotStartTimes: number[];
  }) => {
    const res = createOffer(state, {
      mentorId: activeMember.id,
      ...payload,
    });
    if (!res.ok) {
      return { ok: false as const, error: res.error };
    }
    setState(res.state);
    showToast('success', `Published "${res.offer.title}" to the Marketplace.`);
    return { ok: true as const };
  };

  const handleCompleteBooking = (bookingId: string) => {
    const res = completeBooking(state, { bookingId, actorId: activeMember.id });
    if (!res.ok) {
      showToast('error', res.error);
      return;
    }
    setState(res.state);
    showToast(
      'success',
      `Session ${bookingId} marked Completed! +${res.earnedCredits} credits added to your wallet.`,
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900 transition-colors dark:bg-[#0B132B] dark:text-slate-100">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        members={state.members}
        activeMember={activeMember}
        getBalance={(id) => getMemberBalance(state, id)}
        onSelectMember={handleSelectMember}
        onResetDemo={handleResetDemo}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        activeBookingsCount={activeBookings.length}
        pendingMentorCount={pendingMentorCount}
      />

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-fade-in">
          <div
            role="status"
            className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-md ${
              toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/90 dark:text-emerald-100'
                : 'border-rose-200 bg-rose-50/95 text-rose-900 dark:border-rose-500/40 dark:bg-rose-950/90 dark:text-rose-100'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <p className="text-sm font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 rounded-lg p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        className={
          activeTab === 'home'
            ? 'w-full flex-1'
            : 'mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8'
        }
      >
        {activeTab === 'home' && (
          <HomeView
            activeMember={activeMember}
            memberBalance={memberBalance}
            onExploreSkills={() => setActiveTab('marketplace')}
            onGoToMentorDesk={() => setActiveTab('mentor')}
          />
        )}

        {activeTab === 'marketplace' && (
          <MarketplaceView
            offers={state.offers}
            recommendedOffers={recommendedOffers}
            members={state.members}
            activeMember={activeMember}
            memberBalance={memberBalance}
            activeBookingsCount={activeBookings.length}
            onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView member={activeMember} balance={memberBalance} ledger={memberLedger} />
        )}

        {activeTab === 'sessions' && (
          <MySessionsView
            bookings={learnerBookings}
            members={state.members}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
            onGoToMarketplace={() => setActiveTab('marketplace')}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorDeskView
            activeMember={activeMember}
            members={state.members}
            mentorBookings={mentorBookings}
            topMentors={topMentors}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        )}
      </main>

      {/* Footer */}
      <footer
        className={`border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:text-[#94A3B8] ${
          activeTab === 'home' ? 'mt-0 bg-[#F8FAFC] dark:bg-[#0B132B]' : 'mt-8'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <span>
            <strong className="text-slate-700 dark:text-slate-200">SkillSwap</strong> · Teach one hour. Learn one hour. Keep every credit honest.
          </span>
          <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
            Enrollment No: 2601040083
          </span>
        </div>
      </footer>

      {/* Session Booking Modal */}
      {selectedOffer && (
        <BookingModal
          offer={selectedOffer}
          mentor={
            state.members.find((m) => m.id === selectedOffer.mentorId) ?? state.members[0]
          }
          activeMember={activeMember}
          memberBalance={memberBalance}
          activeBookingsCount={activeBookings.length}
          onClose={() => setSelectedOfferId(null)}
          onConfirmBooking={handleConfirmBooking}
          onGoToSessions={() => {
            setSelectedOfferId(null);
            setActiveTab('sessions');
          }}
        />
      )}
    </div>
  );
}

export default App;
