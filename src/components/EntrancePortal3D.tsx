import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DataFlowCanvas } from './DataFlowCanvas';
import { SkillSwapLogo } from './SkillSwapLogo';
import { TiltCard } from './TiltCard';

interface EntrancePortal3DProps {
  rollNumber: string;
  onEnter: () => void;
}

export const EntrancePortal3D: React.FC<EntrancePortal3DProps> = ({
  rollNumber,
  onEnter,
}) => {
  const [exiting, setExiting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  // Enter key opens immediately
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        triggerEnter();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const triggerEnter = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onEnter();
    }, 340);
  };

  // 3D Orbiting Wireframe Sphere + Particle Halo behind the SkillSwap centerpiece
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let animId = 0;
    let width = 700;
    let height = 500;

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

    const count = 140;
    const pts = Array.from({ length: count }, (_, i) => {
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

    let rot = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const r = Math.min(width, height) * 0.37;

      if (!prefersReducedMotion) rot += 0.0055;

      const tiltX = pointerRef.current.y * 0.4;
      const tiltY = pointerRef.current.x * 0.4 + rot;

      // Dual Red + Emerald Radial Halo
      const g1 = ctx.createRadialGradient(cx - r * 0.25, cy, 8, cx, cy, r * 1.45);
      g1.addColorStop(0, 'rgba(220, 38, 38, 0.22)');
      g1.addColorStop(0.5, 'rgba(16, 185, 129, 0.16)');
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // 3D tilted orbital rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot * 0.45);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.32, r * 0.46, 0.32, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.36)';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.28, r * 0.46, -0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const cosY = Math.cos(tiltY);
      const sinY = Math.sin(tiltY);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      const projected = pts
        .map((p) => {
          const x1 = p.x * cosY - p.z * sinY;
          const z1 = p.x * sinY + p.z * cosY;
          const y2 = p.y * cosX - z1 * sinX;
          const z2 = p.y * sinX + z1 * cosX;
          const persp = 2.7 / (2.7 - z2);
          return {
            sx: cx + x1 * r * persp,
            sy: cy + y2 * r * persp,
            z: z2,
            scale: persp,
            isRed: p.isRed,
            size: p.size,
          };
        })
        .sort((a, b) => a.z - b.z);

      for (const pt of projected) {
        const alpha = Math.max(0.18, Math.min(0.95, (pt.z + 1.2) / 2.2));
        ctx.fillStyle = pt.isRed
          ? `rgba(239, 68, 68, ${alpha})`
          : `rgba(16, 185, 129, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.size * pt.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      className={`relative min-h-[calc(100vh-44px)] w-full bg-neutral-950 text-white overflow-hidden flex flex-col items-center justify-center px-4 py-10 transition-all duration-300 ${
        exiting ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
    >
      {/* Background Data-Flow Particle Streams */}
      <div className="absolute inset-0 z-0 opacity-75">
        <DataFlowCanvas darkMode />
      </div>

      {/* 3D Projection Sphere Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Kinetic Calligraphic Ribbon Stroke (from video) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        fill="none"
        className="pointer-events-none absolute inset-0 w-full h-full z-0 opacity-60"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="portalRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path
          d="M -80 460 C 180 60, 380 540, 610 270 C 800 50, 960 510, 1280 150"
          stroke="url(#portalRibbon)"
          strokeWidth="18"
          strokeLinecap="round"
          className="animate-signature-stroke"
        />
      </svg>

      {/* Curved 3D Perspective Ribbon Text (from video 00:09–00:10) */}
      <div
        aria-hidden="true"
        className="relative z-10 mb-5 flex items-center gap-6 text-xs sm:text-sm font-mono tracking-[0.35em] text-neutral-400 uppercase select-none"
        style={{ transform: 'perspective(600px) rotateX(18deg)' }}
      >
        <span className="text-red-400">SKILLSWAP</span>
        <span>·</span>
        <span className="text-white">3D PEER EXCHANGE</span>
        <span>·</span>
        <span className="text-emerald-400">SKILLSWAP</span>
      </div>

      {/* Central Interactive 3D Clickable SkillSwap Portal Card */}
      <div className="relative z-10 w-full max-w-lg">
        <TiltCard
          maxTilt={11}
          className="rounded-3xl border border-neutral-800 bg-neutral-900/80 backdrop-blur-2xl p-8 sm:p-11 text-center cursor-pointer"
        >
          <button
            type="button"
            onClick={triggerEnter}
            className="w-full flex flex-col items-center text-center focus:outline-none group"
          >
            <div className="mb-6 p-3 rounded-2xl border border-neutral-800 bg-neutral-950/80 shadow-lg group-hover:scale-105 transition-transform duration-200">
              <SkillSwapLogo size={56} />
            </div>

            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-emerald-400 mb-2">
              Nikhil S · {rollNumber}
            </p>

            <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-white">
              Skill<span className="text-red-500">Swap</span>
            </h1>

            <p className="font-script text-3xl sm:text-4xl text-emerald-300 mt-2">
              Teach one hour. Learn one hour.
            </p>

            <p className="text-xs sm:text-sm text-neutral-400 mt-4 max-w-sm leading-relaxed">
              Interactive 3D Time-Credit Marketplace &amp; Zero-Drift Escrow Ledger. Click below to open the full workspace.
            </p>

            <div className="mt-8 inline-flex items-center gap-3 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-emerald-600 group-hover:from-red-500 group-hover:to-emerald-500 text-white font-semibold text-sm shadow-xl transition-all duration-200 group-hover:scale-[1.03]">
              <Sparkles className="w-4 h-4" />
              <span>Open SkillSwap</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </TiltCard>
      </div>

      <p className="relative z-10 mt-6 text-xs text-neutral-500 font-mono">
        Click SkillSwap or press <kbd className="text-neutral-300">Enter</kbd> to launch
      </p>
    </div>
  );
};
