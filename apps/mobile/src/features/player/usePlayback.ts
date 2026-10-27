import { useCallback, useEffect, useRef, useState } from 'react';

import type { StoryDetailResponse } from '@story/contracts';

import { catalogApi } from '../../services/api/client';
import {
  createPlaybackAdapter,
  initialPlaybackStatus,
  type PlaybackAdapter,
  type PlaybackStatus,
} from './playback-adapter';

export function usePlayback() {
  const adapter = useRef<PlaybackAdapter | null>(null);
  const selectedId = useRef<string | null>(null);
  const selectedUrl = useRef<string | null>(null);
  const selectedMetadata = useRef<{ title: string; artist: string } | null>(
    null,
  );
  const [status, setStatus] = useState<PlaybackStatus>(initialPlaybackStatus);

  const getAdapter = useCallback(() => {
    if (!adapter.current) adapter.current = createPlaybackAdapter(setStatus);
    return adapter.current;
  }, []);

  useEffect(() => () => adapter.current?.dispose(), []);

  const play = useCallback(async () => {
    try {
      await getAdapter().play();
    } catch {
      setStatus((current) => ({
        ...current,
        playing: false,
        loading: false,
        error: true,
      }));
    }
  }, [getAdapter]);

  const select = useCallback(
    (story: StoryDetailResponse, autoplay = true) => {
      if (selectedId.current !== story.id) {
        selectedId.current = story.id;
        selectedUrl.current = catalogApi.mediaUrl(story.finalMediaId);
        selectedMetadata.current = { title: story.title, artist: story.author };
        setStatus({ ...initialPlaybackStatus, loading: true });
        getAdapter().load(selectedUrl.current, selectedMetadata.current);
      }
      if (autoplay) void play();
    },
    [getAdapter, play],
  );

  const seek = useCallback(
    async (position: number) => {
      if (!Number.isFinite(position) || position < 0) return;
      const target = status.duration
        ? Math.min(position, status.duration)
        : position;
      try {
        await getAdapter().seek(target);
        setStatus((current) => ({
          ...current,
          position: target,
          error: false,
          ended: false,
        }));
      } catch {
        setStatus((current) => ({
          ...current,
          playing: false,
          loading: false,
          error: true,
        }));
      }
    },
    [getAdapter, status.duration],
  );

  const retry = useCallback(() => {
    if (!selectedUrl.current || !selectedMetadata.current) return;
    setStatus({ ...initialPlaybackStatus, loading: true });
    getAdapter().load(selectedUrl.current, selectedMetadata.current);
    void play();
  }, [getAdapter, play]);

  return {
    status,
    select,
    play,
    pause: () => getAdapter().pause(),
    seek,
    retry,
  };
}
