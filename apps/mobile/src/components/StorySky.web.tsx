import { useEffect, useRef } from 'react';
import { useAppearance } from '../theme/AppearanceContext';
import { useMotionEnvironment } from './useMotionEnvironment';

export function StorySky({ quiet = false }: { quiet?: boolean }) {
  const { appearance } = useAppearance();
  const { reduced, foreground } = useMotionEnvironment();
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;
    const night = appearance === 'night';
    let width = 1,
      height = 1,
      frame = 0,
      last = 0;
    const moving = !reduced && foreground;
    const draw = (time: number) => {
      const t = moving ? time / 1000 : 0;
      context.clearRect(0, 0, width, height);
      const glow = (x: number, y: number, radius: number, color: string) => {
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'transparent');
        context.fillStyle = gradient;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      };
      glow(
        width * 0.88,
        height * 0.19,
        Math.max(240, width * 0.28),
        night ? '#6578B02B' : '#F4C76545',
      );
      glow(
        width * 0.08,
        height * 0.77,
        Math.max(240, width * 0.3),
        night ? '#7F699D22' : '#EAB7A530',
      );
      glow(width * 0.18, height * 0.16, 280, night ? '#435A8820' : '#BEABD522');
      context.globalAlpha = quiet ? 0.28 : 1;
      const sunX = width > 700 ? width * 0.95 : width * 0.88;
      const sunY = height * 0.22;
      const radius = width > 700 ? 34 : 23;
      const drift = moving ? Math.sin(t * 0.18) * 5 : 0;
      glow(sunX, sunY + drift, radius * 2.9, night ? '#EBD09B22' : '#F6CB6D40');
      context.fillStyle = night ? '#DCC895' : '#EBC375';
      context.beginPath();
      context.arc(sunX, sunY + drift, radius, 0, Math.PI * 2);
      context.fill();
      if (night) {
        context.save();
        context.globalCompositeOperation = 'destination-out';
        context.globalAlpha = 1;
        context.beginPath();
        context.arc(
          sunX + radius * 0.42,
          sunY + drift - radius * 0.25,
          radius * 0.92,
          0,
          Math.PI * 2,
        );
        context.fill();
        context.restore();
      } else {
        context.strokeStyle = '#E3AD564D';
        context.lineWidth = 3;
        context.lineCap = 'round';
        for (let i = 0; i < 10; i++) {
          const angle = (i * Math.PI) / 5 + t * 0.012;
          context.beginPath();
          context.moveTo(
            sunX + Math.cos(angle) * (radius + 10),
            sunY + drift + Math.sin(angle) * (radius + 10),
          );
          context.lineTo(
            sunX + Math.cos(angle) * (radius + 19),
            sunY + drift + Math.sin(angle) * (radius + 19),
          );
          context.stroke();
        }
      }
      const count = width < 700 ? (night ? 30 : 12) : night ? 72 : 24;
      for (let i = 0; i < count; i++) {
        const x =
          (((i * 73 + 13) % 101) / 101) * width + Math.sin(t * 0.12 + i) * 4;
        const y = (((i * 47 + 9) % 97) / 97) * height;
        const pulse = moving
          ? 0.36 + 0.18 * Math.sin(t * (0.35 + (i % 3) * 0.06) + i)
          : 0.38;
        context.globalAlpha = pulse * (quiet ? 0.3 : 1);
        context.fillStyle = night
          ? ['#EED398', '#BEC4EF', '#CBAFD9'][i % 3]
          : ['#C5B37D', '#B3C6A1', '#C5ACC8'][i % 3];
        const size = i % 7 === 0 ? 3 : 1.4;
        if (night && i % 7 === 0) {
          context.beginPath();
          context.moveTo(x, y - size);
          context.quadraticCurveTo(x + 0.6, y - 0.6, x + size, y);
          context.quadraticCurveTo(x + 0.6, y + 0.6, x, y + size);
          context.quadraticCurveTo(x - 0.6, y + 0.6, x - size, y);
          context.quadraticCurveTo(x - 0.6, y - 0.6, x, y - size);
          context.fill();
        } else {
          context.beginPath();
          context.arc(x, y, size, 0, Math.PI * 2);
          context.fill();
        }
      }
      context.globalAlpha = quiet ? 0.12 : 0.3;
      context.fillStyle = night ? '#8C9BBE' : '#FFFFFF';
      for (let i = 0; i < 3; i++) {
        const x =
          width * [0.08, 0.81, 0.5][i] +
          Math.sin(t * 0.06 + i) * (moving ? 12 : 0);
        const y = height * [0.27, 0.58, 0.91][i];
        context.beginPath();
        context.ellipse(x, y, 56, 10, 0, 0, Math.PI * 2);
        context.ellipse(x - 12, y - 6, 25, 13, 0, 0, Math.PI * 2);
        context.ellipse(x + 12, y - 4, 30, 12, 0, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };
    const resize = () => {
      const rect = element.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    const tick = (time: number) => {
      if (time - last > 32) {
        draw(time);
        last = time;
      }
      frame = requestAnimationFrame(tick);
    };
    if (moving) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [appearance, foreground, quiet, reduced]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      data-testid="story-sky"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
}
