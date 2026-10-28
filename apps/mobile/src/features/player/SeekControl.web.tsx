import { useState } from 'react';
import { ptBR } from '../../locales/pt-BR';
import { useAppearance } from '../../theme/AppearanceContext';
import { playbackClock } from './playback-presentation';
import type { SeekControlProps } from './playback-presentation';

export function SeekControl({
  position,
  duration,
  disabled,
  onSeek,
}: SeekControlProps) {
  const { tokens } = useAppearance();
  const [focused, setFocused] = useState(false);
  const maximum = Number.isFinite(duration) && duration > 0 ? duration : 1;
  const value = Math.min(
    maximum,
    Math.max(0, Number.isFinite(position) ? position : 0),
  );
  return (
    <input
      type="range"
      aria-label={ptBR.seekAudio}
      aria-valuemin={0}
      aria-valuemax={maximum}
      aria-valuenow={value}
      aria-valuetext={ptBR.sliderValue(
        playbackClock(value),
        playbackClock(duration),
      )}
      min={0}
      max={maximum}
      step="any"
      value={value}
      disabled={disabled}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(event) => onSeek(Number(event.currentTarget.value))}
      onKeyDown={(event) => {
        const targets: Record<string, number> = {
          ArrowLeft: value - 5,
          ArrowDown: value - 5,
          ArrowRight: value + 5,
          ArrowUp: value + 5,
          Home: 0,
          End: maximum,
        };
        if (!disabled && event.key in targets) {
          event.preventDefault();
          onSeek(Math.min(maximum, Math.max(0, targets[event.key]!)));
        }
      }}
      style={{
        display: 'block',
        boxSizing: 'border-box',
        width: '100%',
        minWidth: 44,
        height: 44,
        margin: 0,
        padding: 0,
        accentColor: tokens.accent,
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        background: 'transparent',
        outline: focused ? `2px solid ${tokens.focus}` : 'none',
        outlineOffset: 2,
        borderRadius: 8,
      }}
    />
  );
}
