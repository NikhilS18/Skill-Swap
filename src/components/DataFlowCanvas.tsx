import React, { useEffect, useRef } from 'react';

interface DataFlowCanvasProps {
  className?: string;
  darkMode?: boolean;
  globalAmbient?: boolean;
}

interface StreamParticle {
  x: number;
  y: number;
  speed: number;
  length: number;
  radius: number;
  color: string;
  alpha: number;
}

export const DataFlowCanvas: React.FC<DataFlowCanvasProps> = ({
  className = '',
  darkMode = true,
  globalAmbient = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 800;
    let height = 480;
    let animId = 0;

    const palette = darkMode
      ? [
          '16, 185, 129',  // Emerald
          '52, 211, 153',  // Bright Emerald
          '239, 68, 68',   // Crimson Red
          '220, 38, 38',   // Deep Crimson
          '248, 250, 252', // Crisp White Spark
        ]
      : [
          '5, 150, 105',   // Rich Emerald for Light Mode
          '16, 185, 129',
          '220, 38, 38',   // Rich Crimson for Light Mode
          '185, 28, 28',
        ];

    const lanes = globalAmbient ? 22 : 18;
    const particleCount = globalAmbient ? 110 : 135;
    let particles: StreamParticle[] = [];

    const initParticles = () => {
      particles = Array.from({ length: particleCount }, (_, i) => {
        const lane = i % lanes;
        const yBase = ((lane + 0.5) / lanes) * height;
        const spread = (Math.random() - 0.5) * (height / lanes) * 0.48;
        return {
          x: Math.random() * width,
          y: yBase + spread,
          speed: 1.1 + Math.random() * 2.9,
          length: 26 + Math.random() * 92,
          radius: 0.9 + Math.random() * 1.8,
          color: palette[i % palette.length],
          alpha: (globalAmbient ? (darkMode ? 0.34 : 0.22) : 0.65) * (0.5 + Math.random() * 0.5),
        };
      });
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth || window.innerWidth;
      height = parent.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (!globalAmbient) {
        const bgGlow = ctx.createRadialGradient(
          width * 0.72,
          height * 0.5,
          10,
          width * 0.72,
          height * 0.5,
          width * 0.55
        );
        bgGlow.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
        bgGlow.addColorStop(0.5, 'rgba(220, 38, 38, 0.09)');
        bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bgGlow;
        ctx.fillRect(0, 0, width, height);
      }

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.speed;
          if (p.x - p.length > width) {
            p.x = -20 - Math.random() * 100;
          }
        }

        const edgeMask = globalAmbient
          ? 1
          : Math.min(1, Math.max(0.18, (p.x - width * 0.12) / (width * 0.35)));
        const effectiveAlpha = p.alpha * edgeMask;

        const grad = ctx.createLinearGradient(p.x - p.length, p.y, p.x, p.y);
        grad.addColorStop(0, `rgba(${p.color}, 0)`);
        grad.addColorStop(0.7, `rgba(${p.color}, ${effectiveAlpha * 0.45})`);
        grad.addColorStop(1, `rgba(${p.color}, ${effectiveAlpha})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = p.radius * 1.15;
        ctx.beginPath();
        ctx.moveTo(p.x - p.length, p.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = `rgba(${p.color}, ${Math.min(1, effectiveAlpha * 1.25)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${p.color}, ${effectiveAlpha * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.x - p.length * 0.35, p.y, p.radius * 0.65, 0, Math.PI * 2);
        ctx.arc(p.x - p.length * 0.65, p.y, p.radius * 0.45, 0, Math.PI * 2);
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
  }, [darkMode, globalAmbient]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block w-full h-full ${className}`}
    />
  );
};
