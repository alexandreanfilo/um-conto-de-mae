export type ApiErrorCode =
  | 'INTERNAL_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'NOT_FOUND'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'SERVICE_UNAVAILABLE'
  | 'UNAUTHORIZED'
  | 'VALIDATION_ERROR';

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
  getStatus?: () => unknown;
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

  if (isInvalidJson(exception)) {
    return {
      body: {
        code: 'VALIDATION_ERROR',
        message: 'Request body is invalid.',
      },
      status: 400,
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

function isInvalidJson(exception: unknown): boolean {
  if (typeof exception !== 'object' || exception === null) {
    return false;
  }
  const error = exception as StatusError;
  return (
    error.type === 'entity.parse.failed' ||
    (typeof error.getStatus === 'function' && error.getStatus() === 400)
  );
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
