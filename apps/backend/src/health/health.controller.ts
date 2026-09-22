import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@story/contracts';

import { HealthService } from './health.service';

@Controller('health')
export class HealthController {
  public constructor(private readonly health: HealthService) {}

  @Get()
  public readiness(): Promise<HealthResponse> {
    return this.health.check();
  }
}
