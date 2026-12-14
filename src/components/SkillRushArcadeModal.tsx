import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Flame, Gamepad2, Play, RotateCcw, Trophy, X, Zap } from 'lucide-react';
import { soundSynth } from '../utils/soundSynth';

interface SkillRushArcadeModalProps {
  open: boolean;
  memberName: string;
  currentXp: number;
  onClose: () => void;
  onFinishRun: (earnedXp: number, unlockedBadge?: string) => void;
}

const SKILL_WORDS = [
  'typescript',
  'escrow',
  'react',
  'figma',
  'python',
  'ledger',
  'mentor',
  'guitar',
  'calculus',
  'algorithm',
  'refund',
  'schedule',
  'design',
  'strategy',
  'credit',
  'swap',
];

interface RuleQuestion {
  prompt: string;
  options: string[];
  answer: string;
}

const RULE_QUESTIONS: RuleQuestion[] = [
  {
    prompt: '3-credit booking cancelled 45 mins before start. Refund = ?',
    options: ['3 Credits', '1 Credit', '0 Credits'],
    answer: '1 Credit',
  },
  {
    prompt: '5-credit booking cancelled 4 hours before start. Refund = ?',
    options: ['5 Credits', '2 Credits', '3 Credits'],
    answer: '5 Credits',
  },
  {
    prompt: 'When do mentors receive credits for a booked session?',
    options: ['At booking time', 'After Mark Completed', '1 hour before start'],
    answer: 'After Mark Completed',
  },
  {
    prompt: 'Maximum active Booked sessions a learner can hold at once?',
    options: ['2 Bookings', '3 Bookings', '5 Bookings'],
    answer: '3 Bookings',
  },
];

export const SkillRushArcadeModal: React.FC<SkillRushArcadeModalProps> = ({
  open,
  memberName,
  currentXp,
  onClose,
  onFinishRun,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [wordsCleared, setWordsCleared] = useState(0);
  const [currentWord, setCurrentWord] = useState('typescript');
  const [typed, setTyped] = useState('');
  const [ruleQ, setRuleQ] = useState<RuleQuestion | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const pickWord = () =>
    SKILL_WORDS[Math.floor(Math.random() * SKILL_WORDS.length)];

  const startGame = () => {
    setPhase('playing');
    setTimeLeft(30);
    setScore(0);
    setCombo(1);
    setWordsCleared(0);
    setCurrentWord(pickWord());
    setTyped('');
    setRuleQ(null);
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  useEffect(() => {
    if (!open) {
      setPhase('ready');
      return;
    }
  }, [open]);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      setPhase('done');
      const earned = Math.max(25, score);
      const badge = score >= 180 ? 'Arcade Ace' : undefined;
      onFinishRun(earned, badge);
      soundSynth.playSuccess();
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [phase, timeLeft, score, onFinishRun]);

  const multiplier = useMemo(() => {
    if (combo >= 8) return 5;
    if (combo >= 4) return 3;
    if (combo >= 2) return 2;
    return 1;
  }, [combo]);

  const wpm = useMemo(() => {
    const elapsed = Math.max(1, 30 - timeLeft);
    return Math.round((wordsCleared / elapsed) * 60);
  }, [wordsCleared, timeLeft]);

  const handleType = (val: string) => {
    const clean = val.toLowerCase().trimStart();
    setTyped(clean);
    if (clean === currentWord) {
      const gained = 15 * multiplier;
      setScore((s) => s + gained);
      setCombo((c) => c + 1);
      setWordsCleared((w) => w + 1);
      soundSynth.playArcadeHit(combo);
      setTyped('');

      // Trigger bonus rule flash every 4 words
      if ((wordsCleared + 1) % 4 === 0) {
        setRuleQ(
          RULE_QUESTIONS[Math.floor(Math.random() * RULE_QUESTIONS.length)]
        );
      } else {
        setCurrentWord(pickWord());
      }
    } else if (!currentWord.startsWith(clean)) {
      setCombo(1);
    }
  };

  const handleAnswerRule = (opt: string) => {
    if (!ruleQ) return;
    if (opt === ruleQ.answer) {
      setScore((s) => s + 40);
      setCombo((c) => c + 2);
      soundSynth.playSuccess();
    } else {
      setCombo(1);
      soundSynth.playError();
    }
    setRuleQ(null);
    setCurrentWord(pickWord());
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Skill Rush Cyber Arcade"
    >
      <div className="w-full max-w-xl rounded-2xl border border-neutral-800 bg-neutral-950 text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <Gamepad2 className="w-5 h-5 text-red-500" />
            <div>
              <h3 className="font-display font-bold text-base">SKILL RUSH ARCADE</h3>
              <p className="text-[11px] text-neutral-400">
                Earns Gamer XP &amp; Cyber Badges ONLY · Real wallet credits untouched
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900"
            aria-label="Close arcade"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {phase === 'ready' && (
            <div className="text-center space-y-5 py-4">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 to-emerald-600 flex items-center justify-center shadow-lg">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <div className="space-y-2">
                <h4 className="text-2xl font-extrabold tracking-tight">
                  30-Second Skill &amp; Rule Sprint
                </h4>
                <p className="text-sm text-neutral-400 max-w-md mx-auto">
                  Type flying skill terms to build x2–x5 combos and answer SkillSwap ledger rule flashes. Current XP for {memberName}:{' '}
                  <span className="font-mono text-emerald-400 font-bold">{currentXp} XP</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
              >
                <Play className="w-4 h-4" />
                Start 30s Sprint
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <div className="space-y-5">
              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3">
                  <p className="text-[11px] text-neutral-400">Time</p>
                  <p className="font-mono text-xl font-bold text-red-400 tabular-nums">
                    {timeLeft}s
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3">
                  <p className="text-[11px] text-neutral-400">Score XP</p>
                  <p className="font-mono text-xl font-bold text-emerald-400 tabular-nums">
                    {score}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3">
                  <p className="text-[11px] text-neutral-400">Combo</p>
                  <p className="font-mono text-xl font-bold text-white tabular-nums flex items-center justify-center gap-1">
                    <Flame className="w-4 h-4 text-red-500" />x{multiplier}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3">
                  <p className="text-[11px] text-neutral-400">Pace</p>
                  <p className="font-mono text-xl font-bold tabular-nums">{wpm} wpm</p>
                </div>
              </div>

              {ruleQ ? (
                <div className="rounded-2xl border border-emerald-500/50 bg-emerald-950/25 p-5 space-y-4">
                  <p className="text-xs font-mono font-bold text-emerald-400">
                    BONUS RULE FLASH (+40 XP)
                  </p>
                  <p className="text-base font-bold">{ruleQ.prompt}</p>
                  <div className="grid gap-2">
                    {ruleQ.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnswerRule(opt)}
                        className="w-full text-left px-4 py-2.5 rounded-xl border border-neutral-700 bg-neutral-900 hover:border-emerald-500 text-sm font-medium transition-colors"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 p-6 text-center space-y-4">
                  <p className="text-xs text-neutral-400 uppercase tracking-widest">
                    Type the glowing term
                  </p>
                  <p className="font-mono text-3xl sm:text-4xl font-extrabold tracking-wider">
                    {currentWord.split('').map((ch, idx) => {
                      const matched = idx < typed.length && typed[idx] === ch;
                      const wrong = idx < typed.length && typed[idx] !== ch;
                      return (
                        <span
                          key={idx}
                          className={
                            matched
                              ? 'text-emerald-400'
                              : wrong
                              ? 'text-red-500 underline'
                              : 'text-white'
                          }
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </p>
                  <input
                    ref={inputRef}
                    type="text"
                    value={typed}
                    onChange={(e) => handleType(e.target.value)}
                    placeholder="Type here..."
                    autoFocus
                    className="w-full max-w-xs mx-auto text-center px-4 py-2.5 rounded-xl border border-neutral-700 bg-neutral-950 font-mono text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}
            </div>
          )}

          {phase === 'done' && (
            <div className="text-center space-y-5 py-4">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Trophy className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-2xl font-extrabold">Run Complete!</h4>
                <p className="text-sm text-neutral-400 mt-1">
                  Added <span className="font-mono font-bold text-emerald-400">+{Math.max(25, score)} Gamer XP</span> to {memberName}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3">
                  <p className="text-xs text-neutral-400">Words</p>
                  <p className="font-mono text-lg font-bold tabular-nums">{wordsCleared}</p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3">
                  <p className="text-xs text-neutral-400">Score</p>
                  <p className="font-mono text-lg font-bold text-emerald-400 tabular-nums">
                    {score}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3">
                  <p className="text-xs text-neutral-400">Wallet Credits</p>
                  <p className="font-mono text-lg font-bold text-neutral-400">Unchanged</p>
                </div>
              </div>

              {score >= 180 && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-xs font-semibold text-emerald-300">
                  <Award className="w-4 h-4" />
                  Unlocked Cyber Badge: Arcade Ace
                </div>
              )}

              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-700 hover:border-emerald-500 text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                >
                  Back to SkillSwap
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
