/* eslint-disable @typescript-eslint/no-require-imports */
/* global process, require */
const ffmpeg = require('fluent-ffmpeg');
const { mkdir } = require('node:fs/promises');
const { join } = require('node:path');

const outputDirectory = process.argv[2];

function save(command, output) {
  return new Promise((resolve, reject) => {
    command.on('end', resolve).on('error', reject).save(output);
  });
}

function meanVolume(input) {
  return new Promise((resolve, reject) => {
    let diagnostics = '';
    ffmpeg(input)
      .audioFilters('volumedetect')
      .format('null')
      .on('stderr', (line) => {
        diagnostics += `${line}\n`;
      })
      .on('error', reject)
      .on('end', () => {
        const match = diagnostics.match(/mean_volume:\s*(-?[\d.]+) dB/);
        if (!match) {
          reject(new Error('Unable to measure signal volume.'));
          return;
        }
        resolve(Number(match[1]));
      })
      .save('/dev/null');
  });
}

function probe(input) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(input, (error, metadata) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(metadata);
    });
  });
}

async function main() {
  await mkdir(outputDirectory, { recursive: true });
  const narration = join(outputDirectory, 'narration.wav');
  const background = join(outputDirectory, 'background.wav');
  const attenuated = join(outputDirectory, 'background-attenuated.wav');
  const mixed = join(outputDirectory, 'mixed.mp3');

  await save(
    ffmpeg()
      .input('sine=frequency=1000:duration=2:sample_rate=44100')
      .inputFormat('lavfi')
      .audioCodec('pcm_s16le'),
    narration,
  );
  await save(
    ffmpeg()
      .input('sine=frequency=200:duration=2:sample_rate=44100')
      .inputFormat('lavfi')
      .audioCodec('pcm_s16le'),
    background,
  );
  await save(
    ffmpeg(background).audioFilters('volume=-18dB').audioCodec('pcm_s16le'),
    attenuated,
  );
  await save(
    ffmpeg()
      .input(narration)
      .input(background)
      .complexFilter(
        [
          '[1:a]volume=-18dB[background]',
          '[0:a][background]amix=inputs=2:duration=first:normalize=0[mixed]',
        ],
        'mixed',
      )
      .outputOptions(['-codec:a libmp3lame', '-q:a 2']),
    mixed,
  );

  const originalVolume = await meanVolume(background);
  const attenuatedVolume = await meanVolume(attenuated);
  const metadata = await probe(mixed);
  await save(ffmpeg(mixed).format('null'), '/dev/null');
  const audioStream = metadata.streams.find(
    (stream) => stream.codec_type === 'audio',
  );

  process.stdout.write(
    `${JSON.stringify({
      attenuationDb: originalVolume - attenuatedVolume,
      codec: audioStream?.codec_name,
      decoded: true,
      duration: Number(metadata.format.duration),
    })}\n`,
  );
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : 'Media check failed.'}\n`,
  );
  process.exitCode = 1;
});
