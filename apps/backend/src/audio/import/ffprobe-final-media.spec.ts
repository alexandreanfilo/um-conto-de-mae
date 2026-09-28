import { FfprobeFinalMedia, MediaCommand } from './ffprobe-final-media';
import { InvalidFinalMediaError } from './final-track-import.service';

const wavMetadata = JSON.stringify({
  format: { duration: '1.25', format_name: 'wav' },
  streams: [{ codec_type: 'audio', codec_name: 'pcm_s16le', sample_rate: '8000' }],
});

describe('final media probe', () => {
  it('returns measured duration and audio codec after full decode', async () => {
    const run = jest.fn<ReturnType<MediaCommand>, Parameters<MediaCommand>>()
      .mockResolvedValueOnce(wavMetadata).mockResolvedValueOnce('');
    const result = await new FfprobeFinalMedia(run).inspect('/media/test.wav', 'audio/wav');
    expect(result).toEqual({ durationMs: 1250, codec: 'pcm_s16le', sampleRate: 8000 });
    expect(run).toHaveBeenCalledWith('ffmpeg', ['-v', 'error', '-xerror', '-i', '/media/test.wav', '-f', 'null', '-']);
  });

  it('rejects media whose actual container does not match its declared type', async () => {
    const run = jest.fn<ReturnType<MediaCommand>, Parameters<MediaCommand>>()
      .mockResolvedValue(JSON.stringify({ format: { duration: '1', format_name: 'mp3' }, streams: [{ codec_type: 'audio', codec_name: 'mp3', sample_rate: '44100' }] }));
    await expect(new FfprobeFinalMedia(run).inspect('file', 'audio/wav')).rejects.toBeInstanceOf(InvalidFinalMediaError);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('rejects a truncated stream that fails full decoding', async () => {
    const run = jest.fn<ReturnType<MediaCommand>, Parameters<MediaCommand>>()
      .mockResolvedValueOnce(wavMetadata).mockRejectedValueOnce(new Error('decode failed'));
    await expect(new FfprobeFinalMedia(run).inspect('file', 'audio/wav')).rejects.toThrow('decode failed');
  });

  it('rejects non-audio media', async () => {
    const run = jest.fn<ReturnType<MediaCommand>, Parameters<MediaCommand>>()
      .mockResolvedValue(JSON.stringify({ format: { duration: '1', format_name: 'wav' }, streams: [{ codec_type: 'video', codec_name: 'h264', sample_rate: '8000' }] }));
    await expect(new FfprobeFinalMedia(run).inspect('file', 'audio/wav')).rejects.toBeInstanceOf(InvalidFinalMediaError);
  });
});
