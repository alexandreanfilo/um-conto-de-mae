import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import { FinalMediaMetadata, FinalMediaProbe, InvalidFinalMediaError } from './final-track-import.service';

const execFileAsync = promisify(execFile);
export type MediaCommand = (command: string, arguments_: string[]) => Promise<string>;
const systemMediaCommand: MediaCommand = async (command, arguments_) => {
  const result = await execFileAsync(command, arguments_, { timeout: 30_000, maxBuffer: 64 * 1024 });
  return result.stdout;
};

export class FfprobeFinalMedia implements FinalMediaProbe {
  constructor(private readonly run: MediaCommand = systemMediaCommand) {}

  async inspect(path: string, mimeType: string): Promise<FinalMediaMetadata> {
    if (!['audio/wav', 'audio/mpeg', 'audio/mp4', 'audio/ogg'].includes(mimeType)) {
      throw new InvalidFinalMediaError();
    }
    const stdout = await this.run('ffprobe', [
      '-v', 'error', '-show_entries',
      'format=duration,format_name:stream=codec_type,codec_name,sample_rate',
      '-of', 'json', path,
    ]);
    const result = JSON.parse(stdout) as {
      format?: { duration?: string; format_name?: string };
      streams?: Array<{ codec_type?: string; codec_name?: string; sample_rate?: string }>;
    };
    const audio = result.streams?.find((stream) => stream.codec_type === 'audio');
    const format = result.format?.format_name ?? '';
    const allowedFormat: Record<string, string[]> = {
      'audio/wav': ['wav'],
      'audio/mpeg': ['mp3'],
      'audio/mp4': ['mov', 'mp4', 'm4a', '3gp', '3g2', 'mj2'],
      'audio/ogg': ['ogg'],
    };
    if (!allowedFormat[mimeType]?.some((name) => format.split(',').includes(name)) || !audio?.codec_name) {
      throw new InvalidFinalMediaError();
    }
    const durationMs = Math.round(Number(result.format?.duration) * 1000);
    const sampleRate = Number(audio.sample_rate);
    if (!Number.isFinite(durationMs) || durationMs <= 0 || !Number.isInteger(sampleRate) || sampleRate <= 0) {
      throw new InvalidFinalMediaError();
    }
    await this.run('ffmpeg', ['-v', 'error', '-xerror', '-i', path, '-f', 'null', '-']);
    return { durationMs, codec: audio.codec_name, sampleRate };
  }
}
