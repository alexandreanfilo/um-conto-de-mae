import { Controller, Get } from '@nestjs/common';

@Controller('openapi.json')
export class OpenApiController {
  @Get()
  public document() {
    return {
      openapi: '3.1.0',
      info: { title: 'Story API', version: '1.0.0' },
      paths: {
        '/api/v1/categories': {
          get: { responses: {
            '200': { description: 'Categories grouped by dimension' },
            '500': { description: 'Internal error' },
          } },
        },
        '/api/v1/auth/login': {
          post: {
            responses: {
              '200': { description: 'Authenticated' },
              '400': { description: 'Validation error' },
              '401': { description: 'Invalid credentials' },
              '413': { description: 'Payload too large' },
              '429': { description: 'Rate limited' },
              '503': { description: 'Service unavailable' },
            },
          },
        },
        '/api/v1/auth/me': {
          get: {
            responses: {
              '200': { description: 'Current adult profile' },
              '401': { description: 'Unauthorized' },
              '503': { description: 'Service unavailable' },
            },
          },
        },
        '/api/v1/health': {
          get: {
            responses: {
              '200': { description: 'Dependencies are ready' },
              '503': { description: 'Dependency unavailable' },
            },
          },
        },
      },
    };
  }
}
