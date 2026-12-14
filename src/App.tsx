import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Command,
  Compass,
  Gamepad2,
  Home,
  Moon,
  Pencil,
  Settings,
  ShieldCheck,
  Sun,
  UserCheck,
  Volume2,
  VolumeX,
  Wallet,
  XCircle,
} from 'lucide-react';
import { BookingModal } from './components/BookingModal';
import { CommandPalette } from './components/CommandPalette';
import { DataFlowCanvas } from './components/DataFlowCanvas';
import { DemoAuditDrawer } from './components/DemoAuditDrawer';
import { EntrancePortal3D } from './components/EntrancePortal3D';
import { MentorProfileModal } from './components/MentorProfileModal';
import { SkillRushArcadeModal } from './components/SkillRushArcadeModal';
import { SkillSwapLogo } from './components/SkillSwapLogo';
import { SmartMatchRadarModal } from './components/SmartMatchRadarModal';
import { createSeedState, STORAGE_KEY } from './engine/seedData';
import {
  bookSession,
  cancelBooking,
  completeSession,
  CreateOfferInput,
  createSkillOffer,
  getMemberBalance,
  submitRating,
  updateBookingNote,
} from './engine/skillSwapEngine';
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MentorDeskPage } from './pages/MentorDeskPage';
import { RanksPage } from './pages/RanksPage';
import { SessionsPage } from './pages/SessionsPage';
import { SettingsPage } from './pages/SettingsPage';
import { WalletPage } from './pages/WalletPage';
import {
  AppView,
  Booking,
  Member,
  SkillCategory,
  SkillOffer,
  SkillSwapState,
} from './types/skillswap';
import { soundSynth } from './utils/soundSynth';

const VALID_VIEWS: AppView[] = [
  'home',
  'marketplace',
  'wallet',
  'sessions',
  'mentor',
  'ranks',
  'settings',
];

function loadInitialState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkillSwapState;
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.offers)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed
  }
  return createSeedState(Date.now());
}

function getHashView(): AppView {
  const hash = window.location.hash.replace('#', '') as AppView;
  return VALID_VIEWS.includes(hash) ? hash : 'home';
}

interface ToastItem {
  id: string;
  ok: boolean;
  message: string;
}

export default function App() {
  const [state, setState] = useState<SkillSwapState>(loadInitialState);
  const [portalEntered, setPortalEntered] = useState<boolean>(false);
  const [view, setView] = useState<AppView>(getHashView);
  const [initialCategory, setInitialCategory] = useState<SkillCategory | 'All'>('All');
  const [initialSearch, setInitialSearch] = useState<string>('');

  // Modals & Drawers
  const [bookingOffer, setBookingOffer] = useState<SkillOffer | null>(null);
  const [inspectedMentor, setInspectedMentor] = useState<Member | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [radarOpen, setRadarOpen] = useState(false);
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [warpActive, setWarpActive] = useState(false);
  const [memberDropdownOpen, setMemberDropdownOpen] = useState(false);
  const [editingRollInline, setEditingRollInline] = useState(false);
  const [rollDraft, setRollDraft] = useState(state.rollNumber);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const keyBufferRef = useRef('');
  const actionLockRef = useRef(false);

  const pushToast = useCallback((ok: boolean, message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, ok, message }]);
    if (ok) soundSynth.playSuccess();
    else soundSynth.playError();
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  // Persist to localStorage + sync theme & audio
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues
    }
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    soundSynth.setEnabled(state.soundEnabled);
  }, [state]);

  // Sync URL hash without risking 404 on refresh
  useEffect(() => {
    if (window.location.hash !== `#${view}`) {
      window.history.replaceState(null, '', `#${view}`);
    }
  }, [view]);

  useEffect(() => {
    const onHash = () => setView(getHashView());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Global Click-Glow Burst (Red & Emerald flash on pointerdown)
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const burst = document.createElement('div');
      burst.className = 'click-glow-burst';
      burst.style.left = `${e.clientX}px`;
      burst.style.top = `${e.clientY}px`;
      document.body.appendChild(burst);
      window.setTimeout(() => burst.remove(), 550);
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const triggerArcadeLaunch = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setArcadeOpen(true);
      return;
    }
    setWarpActive(true);
    soundSynth.playSuccess();
    window.setTimeout(() => {
      setWarpActive(false);
      setArcadeOpen(true);
    }, 680);
  }, []);

  // Global keyboard shortcuts: Ctrl+K / Cmd+K + Secret PLAY typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        keyBufferRef.current = (keyBufferRef.current + e.key.toUpperCase()).slice(-4);
        if (keyBufferRef.current === 'PLAY') {
          keyBufferRef.current = '';
          triggerArcadeLaunch();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerArcadeLaunch]);

  const navigate = (nextView: AppView, cat?: SkillCategory, query?: string) => {
    soundSynth.playClick();
    if (cat) setInitialCategory(cat);
    else if (nextView !== 'marketplace') setInitialCategory('All');
    if (typeof query === 'string') setInitialSearch(query);
    else if (nextView !== 'marketplace') setInitialSearch('');
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Protected action helpers with double-click idempotency lock
  const runGuarded = <T,>(fn: () => T): T | undefined => {
    if (actionLockRef.current) return undefined;
    actionLockRef.current = true;
    try {
      return fn();
    } finally {
      window.setTimeout(() => {
        actionLockRef.current = false;
      }, 150);
    }
  };

  const handleConfirmBook = (
    offerId: string,
    slotId: string,
    learningNote: string
  ): { ok: boolean; message: string; booking?: Booking } => {
    const res = runGuarded(() => {
      const outcome = bookSession(state, state.activeMemberId, offerId, slotId, learningNote);
      if (outcome.result.ok) {
        setState(outcome.nextState);
        pushToast(true, outcome.result.message);
      } else {
        pushToast(false, outcome.result.message);
      }
      return {
        ok: outcome.result.ok,
        message: outcome.result.message,
        booking: outcome.result.data,
      };
    });
    return res ?? { ok: false, message: 'Action in progress, please wait.' };
  };

  const handleCancelBooking = (bookingId: string) => {
    runGuarded(() => {
      const outcome = cancelBooking(state, bookingId, state.activeMemberId);
      if (outcome.result.ok) {
        setState(outcome.nextState);
        pushToast(true, outcome.result.message);
      } else {
        pushToast(false, outcome.result.message);
      }
    });
  };

  const handleCompleteSession = (bookingId: string) => {
    runGuarded(() => {
      const outcome = completeSession(state, bookingId, state.activeMemberId);
      if (outcome.result.ok) {
        setState(outcome.nextState);
        pushToast(true, outcome.result.message);
      } else {
        pushToast(false, outcome.result.message);
      }
    });
  };

  const handleRateSession = (bookingId: string, stars: number, comment: string) => {
    runGuarded(() => {
      const outcome = submitRating(state, bookingId, state.activeMemberId, stars, comment);
      if (outcome.result.ok) {
        setState(outcome.nextState);
        pushToast(true, outcome.result.message);
      } else {
        pushToast(false, outcome.result.message);
      }
    });
  };

  const handleSaveLearningNote = (bookingId: string, note: string) => {
    const outcome = updateBookingNote(state, bookingId, state.activeMemberId, note);
    if (outcome.result.ok) {
      setState(outcome.nextState);
      pushToast(true, outcome.result.message);
    }
  };

  const handleCreateOffer = (input: CreateOfferInput) => {
    const outcome = createSkillOffer(state, input);
    if (outcome.result.ok) {
      setState(outcome.nextState);
      pushToast(true, outcome.result.message);
    } else {
      pushToast(false, outcome.result.message);
    }
    return { ok: outcome.result.ok, message: outcome.result.message };
  };

  const handleUpdateRollNumber = (roll: string) => {
    const clean = roll.trim() || '2601010042';
    setState((prev) => ({ ...prev, rollNumber: clean }));
    setRollDraft(clean);
    setEditingRollInline(false);
    pushToast(true, `Roll Number updated to ${clean}`);
  };

  const handleResetDemo = () => {
    const fresh = createSeedState(Date.now(), {
      rollNumber: state.rollNumber,
      theme: state.theme,
      soundEnabled: state.soundEnabled,
    });
    setState(fresh);
    pushToast(true, 'Demo snapshot reset with fresh relative timestamps.');
  };

  const handleArcadeFinish = useCallback(
    (earnedXp: number, unlockedBadge?: string) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== prev.activeMemberId) return m;
          const badges =
            unlockedBadge && !m.arcadeBadges.includes(unlockedBadge)
              ? [...m.arcadeBadges, unlockedBadge]
              : m.arcadeBadges;
          return { ...m, gamerXp: m.gamerXp + earnedXp, arcadeBadges: badges };
        }),
      }));
    },
    []
  );

  const activeMember = state.members.find((m) => m.id === state.activeMemberId)!;
  const activeBalance = getMemberBalance(state, activeMember.id);

  const navItems: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'marketplace', label: 'Explore', icon: <Compass className="w-4 h-4" /> },
    { id: 'wallet', label: 'Vault', icon: <Wallet className="w-4 h-4" /> },
    { id: 'sessions', label: 'Sessions', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'mentor', label: 'Mentor', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'ranks', label: 'Ranks', icon: <Award className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="relative min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors duration-200 overflow-x-hidden pb-20 lg:pb-0">
      {/* GLOBAL ANIMATED DATA-FLOW PARTICLE STREAM RUNNING ACROSS ALL PAGES */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <DataFlowCanvas darkMode={state.theme === 'dark'} globalAmbient />
      </div>

      {/* MANDATORY TOP ROLL NUMBER COMPLIANCE BOX (Left: Roll No | Spaced Right: Builder Nikhil S) */}
      <div className="relative z-40 w-full bg-neutral-950 text-white border-b border-red-600/50 px-4 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          {/* Left: Clean Roll Number Box */}
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-md border border-emerald-500/80 bg-neutral-900 shadow-[-4px_0_18px_rgba(220,38,38,0.35),4px_0_18px_rgba(16,185,129,0.4)]">
              <span className="font-mono font-bold tracking-wider text-emerald-400">
                ROLL NO: {state.rollNumber}
              </span>
              <button
                type="button"
                onClick={() => {
                  setRollDraft(state.rollNumber);
                  setEditingRollInline((v) => !v);
                }}
                className="text-neutral-400 hover:text-white transition-colors"
                title="Edit Roll Number"
                aria-label="Edit Roll Number"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
            {editingRollInline && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleUpdateRollNumber(rollDraft);
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={rollDraft}
                  onChange={(e) => setRollDraft(e.target.value)}
                  className="px-2 py-0.5 rounded bg-neutral-800 border border-emerald-500/60 font-mono text-xs text-white w-32 focus:outline-none focus:border-emerald-400"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 rounded bg-emerald-600 text-white font-semibold text-[11px]"
                >
                  Save
                </button>
              </form>
            )}
          </div>

          {/* Right: Spaced Builder Signature & Shortcuts */}
          <div className="flex items-center gap-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-0.5 rounded-md border border-red-500/70 bg-neutral-900/90 shadow-[-4px_0_18px_rgba(220,38,38,0.4),4px_0_18px_rgba(16,185,129,0.35)]">
              <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                Builder
              </span>
              <span className="font-script text-lg font-bold text-red-400 leading-none">
                Nikhil S
              </span>
            </div>

            <div className="hidden md:flex items-center gap-4 text-[11px] text-neutral-400">
              <span>Type <kbd className="font-mono text-red-400">PLAY</kbd> for Arcade</span>
              <span>
                <kbd className="font-mono text-emerald-400">Ctrl+K</kbd> Command Palette
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* If user has not clicked SkillSwap yet, show ONLY the 3D Entrance Portal */}
      {!portalEntered ? (
        <EntrancePortal3D
          rollNumber={state.rollNumber}
          onEnter={() => {
            soundSynth.playSuccess();
            setPortalEntered(true);
          }}
        />
      ) : (
        <>
      {/* Top Editorial Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-950/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left"
          >
            <SkillSwapLogo size={32} />
            <span className="font-display text-lg font-extrabold tracking-tight">
              Skill<span className="text-red-600 dark:text-red-500">Swap</span>
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-neutral-600 dark:text-neutral-300">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  view === item.id
                    ? 'border-red-600 text-neutral-950 dark:text-white font-semibold'
                    : 'border-transparent hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Controls: Member Switcher + Demo & Audit + Utilities */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              title="Command Palette (Ctrl+K)"
              aria-label="Open Command Palette"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              <Command className="w-3.5 h-3.5" />
              <span className="font-mono">K</span>
            </button>

            <button
              type="button"
              onClick={triggerArcadeLaunch}
              title="Play Skill Rush Arcade"
              aria-label="Play Skill Rush Arcade"
              className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-red-600 dark:text-red-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              <Gamepad2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              title={state.soundEnabled ? 'Mute audio' : 'Unmute audio'}
              aria-label="Toggle audio"
              className="hidden md:inline-flex p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              {state.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  theme: prev.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              title="Toggle Light / Dark theme"
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              {state.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setAuditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Demo &amp; Audit</span>
              <span className="sm:hidden">Audit</span>
            </button>

            {/* Demo Member Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMemberDropdownOpen((o) => !o)}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 hover:border-red-500 text-xs font-semibold transition-colors"
              >
                <span className="w-6 h-6 rounded-lg bg-neutral-900 dark:bg-neutral-800 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                  {activeMember.avatarInitials}
                </span>
                <span className="hidden md:inline max-w-[100px] truncate">
                  {activeMember.name.split(' ')[0]}
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {activeBalance} cr
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
              </button>

              {memberDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMemberDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 z-50 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-2xl p-2 space-y-1">
                    <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      Switch Demo Member
                    </p>
                    {state.members.map((m) => {
                      const bal = getMemberBalance(state, m.id);
                      const isCurrent = m.id === state.activeMemberId;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setState((prev) => ({ ...prev, activeMemberId: m.id }));
                            setMemberDropdownOpen(false);
                            pushToast(true, `Switched active member to ${m.name} (${bal} cr)`);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors ${
                            isCurrent
                              ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 font-semibold'
                              : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <p className="truncate font-semibold">{m.name}</p>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                              {m.role}
                            </p>
                          </div>
                          <span className="font-mono font-bold text-red-600 dark:text-red-400 tabular-nums shrink-0">
                            {bal} cr
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Page Viewport (above fixed DataFlow background) */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        {view === 'home' && (
          <HomePage
            state={state}
            onNavigate={navigate}
            onBookOffer={(offer) => setBookingOffer(offer)}
            onInspectMentor={(mentor) => setInspectedMentor(mentor)}
            onOpenRadar={() => setRadarOpen(true)}
          />
        )}
        {view === 'marketplace' && (
          <MarketplacePage
            state={state}
            initialCategory={initialCategory}
            initialSearch={initialSearch}
            onClearInitialCategory={() => {
              setInitialCategory('All');
              setInitialSearch('');
            }}
            onBookOffer={(offer) => setBookingOffer(offer)}
            onInspectMentor={(mentor) => setInspectedMentor(mentor)}
          />
        )}
        {view === 'wallet' && <WalletPage state={state} />}
        {view === 'sessions' && (
          <SessionsPage
            state={state}
            onCancelBooking={handleCancelBooking}
            onRateSession={handleRateSession}
            onSaveLearningNote={handleSaveLearningNote}
          />
        )}
        {view === 'mentor' && (
          <MentorDeskPage
            state={state}
            onCreateOffer={handleCreateOffer}
            onCompleteSession={handleCompleteSession}
          />
        )}
        {view === 'ranks' && (
          <RanksPage
            state={state}
            onInspectMentor={(mentor) => setInspectedMentor(mentor)}
          />
        )}
        {view === 'settings' && (
          <SettingsPage
            state={state}
            onUpdateRollNumber={handleUpdateRollNumber}
            onToggleTheme={(theme) => setState((prev) => ({ ...prev, theme }))}
            onToggleSound={(soundEnabled) =>
              setState((prev) => ({ ...prev, soundEnabled }))
            }
            onSwitchMember={(memberId) => {
              const found = state.members.find((m) => m.id === memberId);
              setState((prev) => ({ ...prev, activeMemberId: memberId }));
              if (found) pushToast(true, `Active member: ${found.name}`);
            }}
            onResetDemoData={handleResetDemo}
          />
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="relative z-10 border-t border-neutral-200 dark:border-neutral-800 mt-12 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-2.5">
            <SkillSwapLogo size={24} />
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">
              SkillSwap
            </span>
            <span>·</span>
            <span>Teach one hour. Learn one hour. Keep every credit honest.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('marketplace')}
              className="hover:text-neutral-900 dark:hover:text-white inline-flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => setAuditOpen(true)}
              className="hover:text-neutral-900 dark:hover:text-white"
            >
              Demo &amp; Audit
            </button>
            <button
              type="button"
              onClick={() => setPortalEntered(false)}
              className="hover:text-neutral-900 dark:hover:text-white"
            >
              3D Intro
            </button>
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="hover:text-neutral-900 dark:hover:text-white"
            >
              Settings
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-lg grid grid-cols-7 px-1 py-1.5"
      >
        {navItems.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-lg text-[10px] font-medium ${
                active
                  ? 'text-red-600 dark:text-emerald-400 font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>
        </>
      )}

      {/* Modals & Overlays */}
      <BookingModal
        offer={bookingOffer}
        state={state}
        onClose={() => setBookingOffer(null)}
        onConfirmBook={handleConfirmBook}
      />

      <MentorProfileModal
        mentor={inspectedMentor}
        state={state}
        onClose={() => setInspectedMentor(null)}
        onSelectOffer={(offer) => setBookingOffer(offer)}
      />

      <CommandPalette
        open={paletteOpen}
        state={state}
        onClose={() => setPaletteOpen(false)}
        onNavigate={(v) => navigate(v)}
        onToggleTheme={() =>
          setState((prev) => ({
            ...prev,
            theme: prev.theme === 'dark' ? 'light' : 'dark',
          }))
        }
        onOpenArcade={triggerArcadeLaunch}
        onOpenAudit={() => setAuditOpen(true)}
        onSelectOffer={(offer) => setBookingOffer(offer)}
        onInspectMentor={(mentor) => setInspectedMentor(mentor)}
      />

      <DemoAuditDrawer
        open={auditOpen}
        state={state}
        onClose={() => setAuditOpen(false)}
        onQuickJump={(memberId, targetView) => {
          const m = state.members.find((x) => x.id === memberId);
          setState((prev) => ({ ...prev, activeMemberId: memberId }));
          navigate(targetView);
          if (m) pushToast(true, `Switched to ${m.name} on ${targetView}`);
        }}
        onResetDemoData={handleResetDemo}
      />

      <SmartMatchRadarModal
        open={radarOpen}
        state={state}
        onClose={() => setRadarOpen(false)}
        onSelectOffer={(offer) => setBookingOffer(offer)}
      />

      <SkillRushArcadeModal
        open={arcadeOpen}
        memberName={activeMember.name}
        currentXp={activeMember.gamerXp}
        onClose={() => setArcadeOpen(false)}
        onFinishRun={handleArcadeFinish}
      />

      {/* Cosmic Warp Flash for PLAY Arcade */}
      {warpActive && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center bg-neutral-950/90 animate-warp-flash"
        >
          <div className="text-center space-y-2">
            <p className="font-mono text-xs tracking-widest text-emerald-400">
              ENTERING CYBER ARCADE
            </p>
            <p className="font-display text-4xl font-extrabold text-white">
              SKILL <span className="text-red-500">RUSH</span>
            </p>
          </div>
        </div>
      )}

      {/* Custom Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-20 lg:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-lg text-xs font-medium flex items-start gap-2.5 backdrop-blur-md ${
              t.ok
                ? 'border-emerald-500/40 bg-white/95 dark:bg-neutral-900/95 text-neutral-900 dark:text-white'
                : 'border-red-500/50 bg-red-50/95 dark:bg-red-950/95 text-red-800 dark:text-red-200'
            }`}
          >
            {t.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
