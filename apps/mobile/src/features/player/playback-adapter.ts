import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Platform } from 'react-native';

export interface PlaybackStatus {
  position: number;
  duration: number | null;
  playing: boolean;
  loading: boolean;
  error: boolean;
  ended: boolean;
}

export interface PlaybackAdapter {
  load(url: string, metadata: { title: string; artist: string }): void;
  play(): Promise<void>;
  pause(): void;
  seek(position: number): Promise<void>;
  dispose(): void;
}

export const initialPlaybackStatus: PlaybackStatus = {
  position: 0,
  duration: null,
  playing: false,
  loading: false,
  error: false,
  ended: false,
};

export function createPlaybackAdapter(
  onStatus: (status: PlaybackStatus) => void,
): PlaybackAdapter {
  if (Platform.OS === 'web') {
    const audio = new Audio();
    audio.preload = 'metadata';
    const report = () =>
      onStatus({
        position: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
        duration:
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : null,
        playing: !audio.paused && !audio.ended && !audio.error,
        loading: audio.networkState === 2 && audio.readyState < 3,
        error: Boolean(audio.error),
        ended: audio.ended,
      });
    const events = [
      'loadedmetadata',
      'durationchange',
      'timeupdate',
      'playing',
      'pause',
      'waiting',
      'canplay',
      'ended',
      'error',
      'seeking',
      'seeked',
    ];
    events.forEach((event) => audio.addEventListener(event, report));
    return {
      load(url) {
        audio.pause();
        audio.src = url;
        audio.load();
        report();
      },
      async play() {
        if (audio.ended) audio.currentTime = 0;
        await audio.play();
        report();
      },
      pause() {
        audio.pause();
        report();
      },
      async seek(position) {
        audio.currentTime = position;
        report();
      },
      dispose() {
        audio.pause();
        events.forEach((event) => audio.removeEventListener(event, report));
        audio.removeAttribute('src');
        audio.load();
      },
    };
  }

  const player = createAudioPlayer(null, { updateInterval: 500 });
  const ready = setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    interruptionMode: 'doNotMix',
    allowsRecording: false,
  });
  let lockScreenMetadata: { title: string; artist: string } | null = null;
  let completed = false;
  const subscription = player.addListener('playbackStatusUpdate', (status) => {
    if (status.didJustFinish) completed = true;
    else if (status.playing) completed = false;
    onStatus({
      position: status.currentTime,
      duration: status.duration > 0 ? status.duration : null,
      playing: status.playing && !status.error && !completed,
      loading: status.isBuffering || !status.isLoaded,
      error: Boolean(status.error),
      ended: completed,
    });
  });
  return {
    load(url, metadata) {
      completed = false;
      player.pause();
      player.clearLockScreenControls();
      lockScreenMetadata = metadata;
      player.replace(url);
    },
    async play() {
      await ready;
      if (completed) {
        completed = false;
        await player.seekTo(0);
      }
      if (lockScreenMetadata) {
        player.setActiveForLockScreen(true, lockScreenMetadata, {
          showSeekBackward: true,
          showSeekForward: true,
        });
      }
      player.play();
    },
    pause() {
      player.pause();
    },
    async seek(position) {
      completed = false;
      await player.seekTo(position);
    },
    dispose() {
      player.clearLockScreenControls();
      subscription.remove();
      player.remove();
    },
  };
}
