import { ptBR } from '../../locales/pt-BR';
import type { PlaybackStatus } from './playback-adapter';

export function playbackClock(seconds: number | null) {
  if (seconds === null || !Number.isFinite(seconds))
    return ptBR.unknownDuration;
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function playbackLabel(status: PlaybackStatus) {
  if (status.error) return ptBR.audioUnavailable;
  if (status.loading) return ptBR.audioLoading;
  if (status.ended) return ptBR.completedHeading;
  return status.playing ? ptBR.audioPlaying : ptBR.audioPaused;
}

export interface SeekControlProps {
  position: number;
  duration: number;
  disabled: boolean;
  onSeek: (position: number) => void;
}
