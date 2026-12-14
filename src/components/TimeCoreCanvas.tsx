import React, { useEffect, useRef } from 'react';
import { SkillCategory } from '../types/skillswap';

interface TimeCoreCanvasProps {
  onSelectCategory?: (category: SkillCategory) => void;
  darkMode?: boolean;
}

const CATEGORIES: { label: SkillCategory; color: string }[] = [
  { label: 'Programming', color: '#EF4444' },
  { label: 'Design', color: '#10B981' },
  { label: 'Music', color: '#F87171' },
  { label: 'Languages', color: '#34D399' },
  { label: 'Business', color: '#DC2626' },
  { label: 'Strategy', color: '#059669' },
];

export const TimeCoreCanvas: React.FC<TimeCoreCanvasProps> = ({
  onSelectCategory,
  darkMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let animId = 0;
    let width = 360;
    let height = 360;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Generate Fibonacci sphere particles
    const count = 90;
    const particles = Array.from({ length: count }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        x: Math.cos(theta) * Math.sin(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(phi),
        isRed: i % 2 === 0,
        size: (i % 3) + 1.4,
      };
    });

    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.31;

      if (!prefersReducedMotion) {
        angle += 0.0065;
      }

      const tiltX = pointerRef.current.y * 0.35;
      const tiltY = pointerRef.current.x * 0.35 + angle;

      // Ambient volumetric crimson + emerald core glow
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 1.35);
      glow.addColorStop(0, darkMode ? 'rgba(220, 38, 38, 0.24)' : 'rgba(220, 38, 38, 0.14)');
      glow.addColorStop(0.55, darkMode ? 'rgba(16, 185, 129, 0.14)' : 'rgba(16, 185, 129, 0.08)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Draw orbital cyber rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle * 0.5);
      ctx.strokeStyle = darkMode ? 'rgba(239, 68, 68, 0.35)' : 'rgba(220, 38, 38, 0.28)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.28, radius * 0.44, 0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = darkMode ? 'rgba(16, 185, 129, 0.38)' : 'rgba(5, 150, 105, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.24, radius * 0.44, -0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Project 3D sphere points
      const cosY = Math.cos(tiltY);
      const sinY = Math.sin(tiltY);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      const projected = particles
        .map((p) => {
          const x1 = p.x * cosY - p.z * sinY;
          const z1 = p.x * sinY + p.z * cosY;
          const y2 = p.y * cosX - z1 * sinX;
          const z2 = p.y * sinX + z1 * cosX;
          const perspective = 2.6 / (2.6 - z2);
          return {
            sx: cx + x1 * radius * perspective,
            sy: cy + y2 * radius * perspective,
            z: z2,
            scale: perspective,
            isRed: p.isRed,
            size: p.size,
          };
        })
        .sort((a, b) => a.z - b.z);

      for (const pt of projected) {
        const alpha = Math.max(0.18, Math.min(0.95, (pt.z + 1.2) / 2.2));
        ctx.fillStyle = pt.isRed
          ? `rgba(220, 38, 38, ${alpha})`
          : `rgba(16, 185, 129, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.size * pt.scale * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner crystal hub
      ctx.fillStyle = darkMode ? '#111827' : '#FFFFFF';
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#DC2626';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('1H', cx, cy);

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, [darkMode]);

  return (
    <div
      className="relative w-full h-[300px] sm:h-[340px] flex items-center justify-center select-none"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      {/* Clickable Orbiting Category Tokens */}
      <div className="absolute inset-0 pointer-events-none">
        {CATEGORIES.map((cat, i) => {
          const positions = [
            'top-3 left-4',
            'top-5 right-4',
            'top-1/2 -translate-y-1/2 left-1',
            'top-1/2 -translate-y-1/2 right-1',
            'bottom-4 left-6',
            'bottom-3 right-5',
          ];
          return (
            <button
              key={cat.label}
              type="button"
              onClick={() => onSelectCategory?.(cat.label)}
              className={`pointer-events-auto absolute ${positions[i]} px-3 py-1.5 rounded-lg text-xs font-medium border transition-transform duration-150 hover:scale-105 whitespace-nowrap shadow-sm bg-white/90 dark:bg-neutral-900/90 border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-100 backdrop-blur-md cursor-pointer`}
            >
              <span
                className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
                style={{ backgroundColor: cat.color }}
              />
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
