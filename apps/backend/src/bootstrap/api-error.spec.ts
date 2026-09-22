import { ApiError, mapException } from './api-error';

describe('mapException', () => {
  it('preserves a stable application error outcome', () => {
    const result = mapException(
      new ApiError(400, 'VALIDATION_ERROR', 'Request data is invalid.'),
    );

    expect(result).toEqual({
      body: {
        code: 'VALIDATION_ERROR',
        message: 'Request data is invalid.',
      },
      status: 400,
    });
  });

  it('maps body parser size failures to the public payload error', () => {
    const result = mapException({
      message: 'request entity too large: jwt-secret',
      status: 413,
      type: 'entity.too.large',
    });

    expect(result).toEqual({
      body: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request body exceeds the allowed size.',
      },
      status: 413,
    });
  });

  it('maps malformed JSON without exposing parser details', () => {
    const result = mapException({
      getStatus: () => 400,
      message: 'Unexpected token: jwt-secret',
    });

    expect(result).toEqual({
      body: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid.',
      },
      status: 400,
    });
  });

  it('maps unexpected failures without exposing the native message', () => {
    const result = mapException(
      new Error('postgresql://admin:password@database/story'),
    );

    expect(result).toEqual({
      body: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred.',
      },
      status: 500,
    });
  });
});
