export type ApiErrorCode =
  'INTERNAL_ERROR' | 'PAYLOAD_TOO_LARGE' | 'UNAUTHORIZED' | 'VALIDATION_ERROR';

export interface ApiErrorBody {
  code: ApiErrorCode;
  message: string;
}

export class ApiError extends Error {
  public constructor(
    public readonly status: number,
    public readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface StatusError {
  status?: unknown;
  statusCode?: unknown;
  type?: unknown;
}

export function mapException(exception: unknown): {
  body: ApiErrorBody;
  status: number;
} {
  if (exception instanceof ApiError) {
    return {
      body: { code: exception.code, message: exception.message },
      status: exception.status,
    };
  }

  if (isPayloadTooLarge(exception)) {
    return {
      body: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request body exceeds the allowed size.',
      },
      status: 413,
    };
  }

  return {
    body: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
    },
    status: 500,
  };
}

function isPayloadTooLarge(exception: unknown): boolean {
  if (typeof exception !== 'object' || exception === null) {
    return false;
  }

  const error = exception as StatusError;
  return (
    error.status === 413 ||
    error.statusCode === 413 ||
    error.type === 'entity.too.large'
  );
}
