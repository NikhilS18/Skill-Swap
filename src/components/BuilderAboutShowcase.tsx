import React, { useState } from 'react';
import { Award, Check, Copy, Sparkles } from 'lucide-react';
import { AppView, SkillCategory } from '../types/skillswap';

interface BuilderAboutShowcaseProps {
  rollNumber: string;
  onNavigate: (view: AppView, category?: SkillCategory) => void;
}

type ShowcaseTab = 'about' | 'skills' | 'honors' | 'contact';

const HARD_SKILLS: {
  title: string;
  subtitle: string;
  category: SkillCategory;
  accent: string;
}[] = [
  {
    title: 'React & TypeScript',
    subtitle: 'Strict UI Architecture',
    category: 'Programming',
    accent: 'from-emerald-500/25 via-emerald-600/10 to-transparent hover:border-emerald-500/70',
  },
  {
    title: 'UI/UX in Figma',
    subtitle: 'Editorial Systems',
    category: 'Design',
    accent: 'from-red-500/25 via-red-600/10 to-transparent hover:border-red-500/70',
  },
  {
    title: 'Python Programming',
    subtitle: 'Logic & Automation',
    category: 'Programming',
    accent: 'from-emerald-500/25 via-emerald-600/10 to-transparent hover:border-emerald-500/70',
  },
  {
    title: 'Graphic Design',
    subtitle: 'Typography & Grids',
    category: 'Design',
    accent: 'from-red-500/25 via-red-600/10 to-transparent hover:border-red-500/70',
  },
  {
    title: 'Machine Learning',
    subtitle: 'Model Fundamentals',
    category: 'Programming',
    accent: 'from-emerald-500/25 via-emerald-600/10 to-transparent hover:border-emerald-500/70',
  },
  {
    title: 'Chess Strategy',
    subtitle: 'Endgame Calculation',
    category: 'Strategy',
    accent: 'from-red-500/25 via-red-600/10 to-transparent hover:border-red-500/70',
  },
];

export const BuilderAboutShowcase: React.FC<BuilderAboutShowcaseProps> = ({
  rollNumber,
  onNavigate,
}) => {
  const [tab, setTab] = useState<ShowcaseTab>('about');
  const [copiedRoll, setCopiedRoll] = useState(false);

  const handleCopyRoll = () => {
    navigator.clipboard?.writeText(rollNumber).catch(() => {});
    setCopiedRoll(true);
    setTimeout(() => setCopiedRoll(false), 1800);
  };

  return (
    <section className="relative rounded-3xl bg-neutral-950 text-white border border-neutral-800 overflow-hidden shadow-2xl">
      {/* Kinetic Calligraphic Ribbon Stroke (from reference video) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1100 420"
        fill="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#F8FAFC" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <path
          d="M -60 320 C 120 40, 290 390, 460 210 C 610 50, 740 370, 930 160 C 1020 65, 1080 140, 1160 95"
          stroke="url(#ribbonGrad)"
          strokeWidth="16"
          strokeLinecap="round"
          className="animate-signature-stroke"
        />
      </svg>

      {/* Top Floating Pill Navigation Bar (matching video's About / Skill / Award / Contact bar) */}
      <div className="relative z-10 pt-6 px-6 flex justify-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-1 p-1.5 rounded-full border border-neutral-800 bg-neutral-900/90 backdrop-blur-md">
          {(
            [
              { id: 'about', label: 'About' },
              { id: 'skills', label: 'Hard Skills' },
              { id: 'honors', label: 'Ledger Honors' },
              { id: 'contact', label: 'Identity' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-neutral-950 shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Interactive Content */}
      <div className="relative z-10 p-6 sm:p-10 lg:p-12 min-h-[300px] flex items-center">
        {tab === 'about' && (
          <div className="w-full grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
                About SkillSwap &amp; Builder
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Crafted by{' '}
                <span className="font-script text-5xl sm:text-6xl text-red-400 font-bold tracking-normal">
                  Nikhil S
                </span>
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 max-w-xl leading-relaxed">
                Built on a zero-drift time-credit architecture where every peer hour holds equal worth. Teach React, design, or strategy—and redeem that exact time to learn anything next.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 backdrop-blur-md p-4">
                <p className="text-xs text-neutral-400">Starting Builder</p>
                <p className="font-script text-3xl font-bold text-white mt-1">Nikhil S</p>
              </div>
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 backdrop-blur-md p-4">
                <p className="text-xs text-neutral-400">Roll Number</p>
                <p className="font-mono text-lg font-bold text-emerald-400 mt-2 tabular-nums">
                  {rollNumber}
                </p>
              </div>
              <div className="col-span-2 rounded-2xl border border-neutral-800 bg-gradient-to-r from-red-950/50 via-neutral-900/90 to-emerald-950/50 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-neutral-400">Philosophy</p>
                  <p className="font-semibold text-sm mt-0.5">
                    &ldquo;Teach one hour. Learn one hour. Keep every credit honest.&rdquo;
                  </p>
                </div>
                <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 ml-3" />
              </div>
            </div>
          </div>
        )}

        {tab === 'skills' && (
          <div className="w-full grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-2">
              <p className="font-mono text-xs text-red-400 uppercase tracking-widest">
                Interactive Directory
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                Hard{' '}
                <span className="font-script text-5xl text-emerald-400 font-bold">
                  Skills
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400">
                Click any glowing spotlight tile to jump straight into live workshops in the marketplace.
              </p>
            </div>
            <div className="lg:col-span-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {HARD_SKILLS.map((sk) => (
                <button
                  key={sk.title}
                  type="button"
                  onClick={() => onNavigate('marketplace', sk.category)}
                  className={`text-left rounded-2xl border border-neutral-800 bg-gradient-to-br ${sk.accent} bg-neutral-900/85 p-4 transition-all duration-200 hover:-translate-y-0.5`}
                >
                  <p className="font-bold text-sm text-white">{sk.title}</p>
                  <p className="text-xs text-neutral-400 mt-1">{sk.subtitle}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'honors' && (
          <div className="w-full grid md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 backdrop-blur-md p-5 space-y-2">
              <Award className="w-5 h-5 text-red-400" />
              <h3 className="font-bold text-base">Zero-Drift Conservation</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Every wallet balance derives deterministically from initial 10 credits plus signed ledger entries.
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 backdrop-blur-md p-5 space-y-2">
              <Award className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-base">Real-Clock 2-Hour Refund</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Cancellations &ge;2 hours return 100%; &lt;2 hours return 50% rounded down with full reserve auditability.
              </p>
            </div>
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 backdrop-blur-md p-5 space-y-2">
              <Award className="w-5 h-5 text-white" />
              <h3 className="font-bold text-base">5-Rule Booking Guard</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Blocks insufficient credits, past slots, 3-booking caps, interval overlaps, and self-bookings automatically.
              </p>
            </div>
          </div>
        )}

        {tab === 'contact' && (
          <div className="w-full grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <p className="font-mono text-xs text-emerald-400 uppercase tracking-widest">
                Verified Builder Identity
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
                Nikhil S
              </h2>
              <p className="text-sm text-neutral-400">
                100% Client-Side · Zero-Auth Incognito Ready · Persistent Local Ledger
              </p>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl bg-gradient-to-r from-red-600 to-emerald-600 p-4 sm:p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-white/80">Official Competition Roll Number</p>
                  <p className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                    {rollNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRoll}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors shrink-0"
                >
                  {copiedRoll ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedRoll ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
