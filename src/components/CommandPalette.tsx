import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Command, Search, X } from 'lucide-react';
import { AppView, Member, SkillOffer, SkillSwapState } from '../types/skillswap';

interface CommandPaletteProps {
  open: boolean;
  state: SkillSwapState;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onToggleTheme: () => void;
  onOpenArcade: () => void;
  onOpenAudit: () => void;
  onSelectOffer: (offer: SkillOffer) => void;
  onInspectMentor: (mentor: Member) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  state,
  onClose,
  onNavigate,
  onToggleTheme,
  onOpenArcade,
  onOpenAudit,
  onSelectOffer,
  onInspectMentor,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const commands = useMemo(
    () => [
      { id: '/home', label: 'Go to Home Overview', action: () => onNavigate('home') },
      { id: '/marketplace', label: 'Open Skill Marketplace', action: () => onNavigate('marketplace') },
      { id: '/wallet', label: 'Open Time Vault (Wallet & Ledger)', action: () => onNavigate('wallet') },
      { id: '/sessions', label: 'Open My Sessions & Ratings', action: () => onNavigate('sessions') },
      { id: '/mentor', label: 'Open Mentor Desk & Create Offer', action: () => onNavigate('mentor') },
      { id: '/rank', label: 'View Top Mentors & Badges', action: () => onNavigate('ranks') },
      { id: '/settings', label: 'Open Settings & Roll Number', action: () => onNavigate('settings') },
      { id: '/play', label: 'Launch SKILL RUSH Cyber Arcade', action: () => onOpenArcade() },
      { id: '/audit', label: 'Open Demo & Logic Audit Drawer', action: () => onOpenAudit() },
      { id: '/theme', label: 'Toggle Light / Dark Theme', action: () => onToggleTheme() },
    ],
    [onNavigate, onOpenArcade, onOpenAudit, onToggleTheme]
  );

  const q = query.trim().toLowerCase();

  const matchedCommands = useMemo(
    () =>
      commands.filter(
        (c) =>
          !q || c.id.includes(q) || c.label.toLowerCase().includes(q)
      ),
    [commands, q]
  );

  const matchedOffers = useMemo(() => {
    if (!q || q.startsWith('/')) return [];
    return state.offers
      .filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.category.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [state.offers, q]);

  const matchedMentors = useMemo(() => {
    if (!q || q.startsWith('/')) return [];
    return state.members
      .filter((m) => m.name.toLowerCase().includes(q))
      .slice(0, 4);
  }, [state.members, q]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-neutral-200 dark:border-neutral-800">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type /marketplace, /wallet, /play, /audit or search skills..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {matchedOffers.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Skill Offers
              </p>
              {matchedOffers.map((offer) => (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectOffer(offer);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-900 text-left text-sm"
                >
                  <span className="font-medium">{offer.title}</span>
                  <span className="font-mono text-xs text-red-600 dark:text-red-400">
                    {offer.creditCost} cr · {offer.category}
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedMentors.length > 0 && (
            <div>
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Members &amp; Mentors
              </p>
              {matchedMentors.map((mentor) => (
                <button
                  key={mentor.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onInspectMentor(mentor);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-900 text-left text-sm"
                >
                  <span className="font-medium">{mentor.name}</span>
                  <span className="text-xs text-neutral-500">{mentor.role}</span>
                </button>
              ))}
            </div>
          )}

          <div>
            <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Commands
            </p>
            {matchedCommands.map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={() => {
                  onClose();
                  cmd.action();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-900 text-left text-sm"
              >
                <span className="inline-flex items-center gap-2">
                  <Command className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{cmd.label}</span>
                </span>
                <span className="font-mono text-xs text-neutral-400">{cmd.id}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
