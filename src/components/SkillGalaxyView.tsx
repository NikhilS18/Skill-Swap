import React, { useMemo, useState } from 'react';
import { getOpenFutureSlots } from '../engine/skillSwapEngine';
import { SkillCategory, SkillOffer, SkillSwapState } from '../types/skillswap';

interface SkillGalaxyViewProps {
  offers: SkillOffer[];
  state: SkillSwapState;
  onSelectOffer: (offer: SkillOffer) => void;
}

const CATEGORY_COLORS: Record<SkillCategory, string> = {
  Programming: '#DC2626',
  Design: '#059669',
  Music: '#EF4444',
  Languages: '#10B981',
  Creative: '#B91C1C',
  Business: '#047857',
  Academics: '#E11D48',
  Strategy: '#14B8A6',
};

export const SkillGalaxyView: React.FC<SkillGalaxyViewProps> = ({
  offers,
  state,
  onSelectOffer,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const clusters = useMemo(() => {
    const map = new Map<SkillCategory, SkillOffer[]>();
    for (const o of offers) {
      const list = map.get(o.category) ?? [];
      list.push(o);
      map.set(o.category, list);
    }
    return Array.from(map.entries());
  }, [offers]);

  if (offers.length === 0) {
    return (
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-12 text-center text-sm text-neutral-500">
        No skill satellites match your active filters.
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl border border-neutral-800 bg-neutral-950 text-white overflow-hidden p-6 min-h-[480px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 25%, rgba(220,38,38,0.14), transparent 50%), radial-gradient(circle at 75% 75%, rgba(16,185,129,0.14), transparent 50%)',
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold tracking-tight">3D Interactive Skill Galaxy</h3>
          <p className="text-xs text-neutral-400">
            Orbital category suns synced with your live filters. Click any skill satellite to inspect and book.
          </p>
        </div>
        <span className="font-mono text-xs text-emerald-400 tabular-nums">
          {offers.length} Active Satellites
        </span>
      </div>

      <div className="relative z-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {clusters.map(([category, items], idx) => {
          const sunColor = CATEGORY_COLORS[category] ?? '#10B981';
          return (
            <div
              key={category}
              className="rounded-2xl border border-neutral-800/90 bg-neutral-900/70 backdrop-blur-md p-5 transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                boxShadow: `0 0 28px -12px ${sunColor}55`,
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold text-white shrink-0"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${sunColor}, #111827)`,
                    boxShadow: `0 0 18px ${sunColor}88`,
                  }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div>
                  <h4 className="font-bold text-sm">{category}</h4>
                  <p className="text-xs text-neutral-400">
                    {items.length} {items.length === 1 ? 'orbiting skill' : 'orbiting skills'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {items.map((offer) => {
                  const openCount = getOpenFutureSlots(state, offer.id).length;
                  const mentor = state.members.find((m) => m.id === offer.mentorId);
                  const isHovered = hoveredId === offer.id;
                  return (
                    <button
                      key={offer.id}
                      type="button"
                      onMouseEnter={() => setHoveredId(offer.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => onSelectOffer(offer)}
                      className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-all duration-150 ${
                        isHovered
                          ? 'border-emerald-500 bg-neutral-800/90 translate-x-1'
                          : 'border-neutral-800 bg-neutral-950/60 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm truncate">{offer.title}</span>
                        <span className="font-mono text-xs font-semibold text-red-400 shrink-0 tabular-nums">
                          {offer.creditCost} cr
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-neutral-400 mt-1">
                        <span className="truncate">{mentor?.name}</span>
                        <span
                          className={
                            openCount === 0 ? 'text-red-400 font-medium' : 'text-emerald-400 font-medium'
                          }
                        >
                          {openCount === 0 ? 'Fully Booked' : `${openCount} open`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
