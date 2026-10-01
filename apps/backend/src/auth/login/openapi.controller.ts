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
          get: {
            responses: {
              '200': { description: 'Categories grouped by dimension' },
              '500': { description: 'Internal error' },
            },
          },
        },
        '/api/v1/stories': {
          get: {
            parameters: [
              {
                name: 'page',
                in: 'query',
                schema: { type: 'integer', minimum: 1 },
              },
              {
                name: 'pageSize',
                in: 'query',
                schema: { type: 'integer', minimum: 1, maximum: 50 },
              },
              { name: 'emotion', in: 'query', schema: { type: 'string' } },
              { name: 'timeOfDay', in: 'query', schema: { type: 'string' } },
              {
                name: 'classicCharacter',
                in: 'query',
                schema: { type: 'string' },
              },
              {
                name: 'q',
                in: 'query',
                description:
                  'Case-insensitive published story title or synopsis search; blank means unfiltered',
                schema: { type: 'string', maxLength: 100 },
              },
            ],
            responses: {
              '200': { description: 'Published stories' },
              '400': { description: 'Validation error' },
              '500': { description: 'Internal error' },
            },
          },
        },
        '/api/v1/stories/{id}': {
          get: {
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string', format: 'uuid' },
              },
            ],
            responses: {
              '200': { description: 'Published story detail' },
              '404': { description: 'Story not found' },
              '500': { description: 'Internal error' },
            },
          },
        },
        '/api/v1/audio/{id}/content': {
          get: {
            parameters: [
              {
                name: 'id',
                in: 'path',
                required: true,
                schema: { type: 'string', format: 'uuid' },
              },
              { name: 'Range', in: 'header', schema: { type: 'string' } },
            ],
            responses: {
              '200': { description: 'Full final audio' },
              '206': { description: 'Single byte range' },
              '404': { description: 'Audio not found' },
              '416': { description: 'Unsatisfiable range' },
            },
          },
          head: {
            responses: {
              '200': { description: 'Full final audio metadata' },
              '206': { description: 'Single byte range metadata' },
              '404': { description: 'Audio not found' },
              '416': { description: 'Unsatisfiable range' },
            },
          },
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
