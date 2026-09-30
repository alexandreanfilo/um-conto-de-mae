import { useEffect, useRef } from 'react';

import type { Appearance } from '../../../theme/AppearanceContext';

interface Star {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
}

export function AmbientScene({ appearance }: { appearance: Appearance }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const topGlowRef = useRef<HTMLDivElement>(null);
  const bottomGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const count = appearance === 'night' ? 95 : 65;
    const stars: Star[] = Array.from({ length: count }, (_, index) => ({
      x: ((index * 73 + 19) % 101) / 101,
      y: ((index * 47 + 11) % 97) / 97,
      radius: index % 8 === 0 ? 1.8 : 0.7 + (index % 3) * 0.3,
      phase: index * 0.87,
      speed: 0.012 + (index % 5) * 0.004,
    }));
    const trail: { x: number; y: number; frame: number }[] = [];
    let frame = 0;
    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let surfaceVisible = true;

    function resize() {
      const bounds = canvas!.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    }

    function draw() {
      context!.clearRect(0, 0, width, height);
      const drift =
        reducedMotion.matches || document.hidden
          ? 0
          : Math.sin(frame * 0.008) * 18;
      if (topGlowRef.current) {
        topGlowRef.current.style.transform = `translate3d(${drift}px, 0, 0)`;
      }
      if (bottomGlowRef.current) {
        bottomGlowRef.current.style.transform = `translate3d(${-drift}px, 0, 0)`;
      }
      const base = appearance === 'night' ? '243, 201, 105' : '163, 106, 71';
      const visibleCount = finePointer.matches
        ? stars.length
        : appearance === 'night'
          ? 34
          : 24;
      for (let index = 0; index < visibleCount; index += 1) {
        const star = stars[index];
        const pulse = reducedMotion.matches
          ? 0.55
          : 0.45 + Math.sin(frame * star.speed + star.phase) * 0.28;
        context!.beginPath();
        context!.fillStyle = `rgba(${base}, ${pulse})`;
        context!.arc(
          star.x * width,
          star.y * height,
          star.radius,
          0,
          Math.PI * 2,
        );
        context!.fill();
      }
      if (!reducedMotion.matches && finePointer.matches) {
        while (trail.length && frame - trail[0].frame > 24) trail.shift();
        trail.forEach((point, index) => {
          const radius = 3 + index * 1.6;
          context!.beginPath();
          context!.fillStyle = `rgba(${base}, ${((index + 1) / 90) * (1 - (frame - point.frame) / 25)})`;
          context!.arc(point.x, point.y, radius, 0, Math.PI * 2);
          context!.fill();
        });
      }
    }

    function animate() {
      frame += 1;
      draw();
      animationFrame = window.requestAnimationFrame(animate);
    }

    function syncMotion() {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      trail.length = 0;
      draw();
      if (surfaceVisible && !document.hidden && !reducedMotion.matches) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    }

    function trackPointer(event: PointerEvent) {
      if (
        !surfaceVisible ||
        !finePointer.matches ||
        reducedMotion.matches ||
        document.hidden
      )
        return;
      const bounds = canvas!.getBoundingClientRect();
      trail.push({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
        frame,
      });
      if (trail.length > 8) trail.shift();
    }

    resize();
    syncMotion();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', trackPointer);
    document.addEventListener('visibilitychange', syncMotion);
    reducedMotion.addEventListener('change', syncMotion);
    finePointer.addEventListener('change', syncMotion);
    const observer = new IntersectionObserver(([entry]) => {
      surfaceVisible = entry.isIntersecting;
      syncMotion();
    });
    observer.observe(canvas);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', trackPointer);
      document.removeEventListener('visibilitychange', syncMotion);
      reducedMotion.removeEventListener('change', syncMotion);
      finePointer.removeEventListener('change', syncMotion);
    };
  }, [appearance]);

  const night = appearance === 'night';
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        ref={topGlowRef}
        style={{
          position: 'absolute',
          width: 620,
          height: 620,
          top: '-35%',
          left: '19%',
          borderRadius: '50%',
          background: night
            ? 'rgba(64, 72, 132, 0.22)'
            : 'rgba(251, 215, 151, 0.35)',
          filter: 'blur(110px)',
        }}
      />
      <div
        ref={bottomGlowRef}
        style={{
          position: 'absolute',
          width: 480,
          height: 480,
          bottom: '-20%',
          left: '-12%',
          borderRadius: '50%',
          background: night
            ? 'rgba(46, 79, 137, 0.2)'
            : 'rgba(232, 141, 103, 0.2)',
          filter: 'blur(100px)',
        }}
      />
      <canvas
        data-ambient-scene="true"
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
}
