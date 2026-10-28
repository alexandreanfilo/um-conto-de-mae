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

export function playbackAction(status: PlaybackStatus | null) {
  if (!status)
    return {
      label: ptBR.listenToStory,
      icon: 'play' as const,
      disabled: false,
    };
  if (status.error)
    return {
      label: ptBR.retryAudio,
      icon: 'rotate-ccw' as const,
      disabled: false,
    };
  if (status.playing)
    return { label: ptBR.pauseAudio, icon: 'pause' as const, disabled: false };
  if (status.loading)
    return { label: ptBR.audioLoading, icon: 'play' as const, disabled: true };
  if (status.ended)
    return {
      label: ptBR.replayStory,
      icon: 'rotate-ccw' as const,
      disabled: false,
    };
  return { label: ptBR.playAudio, icon: 'play' as const, disabled: false };
}

export interface SeekControlProps {
  position: number;
  duration: number;
  disabled: boolean;
  onSeek: (position: number) => void;
}
