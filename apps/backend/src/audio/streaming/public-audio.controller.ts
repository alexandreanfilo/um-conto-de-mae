import { Controller, Get, Head, Headers, Param, Res } from '@nestjs/common';
import type { Response } from 'express';

import { ApiError } from '../../bootstrap/api-error';
import { PublicAudioNotFoundError, PublicAudioService } from './public-audio.service';

@Controller('audio')
export class PublicAudioController {
  constructor(private readonly audio: PublicAudioService) {}

  @Head(':id/content')
  head(@Param('id') id: string, @Headers('range') range: string | undefined, @Res() response: Response): Promise<void> {
    return this.send(id, 'HEAD', range, response);
  }

  @Get(':id/content')
  get(@Param('id') id: string, @Headers('range') range: string | undefined, @Res() response: Response): Promise<void> {
    return this.send(id, 'GET', range, response);
  }

  private async send(id: string, method: 'GET' | 'HEAD', range: string | undefined, response: Response): Promise<void> {
    let prepared;
    try {
      prepared = await this.audio.prepare(id, method, range);
    } catch (error) {
      if (error instanceof PublicAudioNotFoundError) throw new ApiError(404, 'NOT_FOUND', 'Audio was not found.');
      throw error;
    }
    response.status(prepared.status);
    for (const [key, value] of Object.entries(prepared.headers)) response.setHeader(key, value);
    if (!prepared.body) { response.end(); return; }
    prepared.body.on('error', () => response.destroy());
    prepared.body.pipe(response);
  }
}
