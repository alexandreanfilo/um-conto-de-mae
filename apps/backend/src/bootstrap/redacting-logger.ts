import { ConsoleLogger, LoggerService } from '@nestjs/common';

const REDACTED = '[REDACTED]';
const SENSITIVE_KEY =
  /authorization|connection.?string|database.?url|jwt|password|secret|token|api.?key/i;
const SENSITIVE_TEXT = [
  /Bearer\s+[^\s]+/gi,
  /postgres(?:ql)?:\/\/[^\s]+/gi,
  /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
];

export function redactSensitiveData(value: unknown): unknown {
  return redact(value, new WeakSet<object>());
}

function redact(value: unknown, seen: WeakSet<object>): unknown {
  if (typeof value === 'string') {
    return SENSITIVE_TEXT.reduce(
      (sanitized, pattern) => sanitized.replace(pattern, REDACTED),
      value,
    );
  }

  if (typeof value !== 'object' || value === null) {
    return value;
  }

  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((entry) => redact(entry, seen));
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      SENSITIVE_KEY.test(key) ? REDACTED : redact(entry, seen),
    ]),
  );
}

export class RedactingLogger implements LoggerService {
  public constructor(
    private readonly delegate: LoggerService = new ConsoleLogger('Application'),
  ) {}

  public debug(message: unknown, ...optionalParams: unknown[]): void {
    this.delegate.debug?.(...this.sanitize(message, optionalParams));
  }

  public error(message: unknown, ...optionalParams: unknown[]): void {
    this.delegate.error(...this.sanitize(message, optionalParams));
  }

  public fatal(message: unknown, ...optionalParams: unknown[]): void {
    this.delegate.fatal?.(...this.sanitize(message, optionalParams));
  }

  public log(message: unknown, ...optionalParams: unknown[]): void {
    this.delegate.log(...this.sanitize(message, optionalParams));
  }

  public verbose(message: unknown, ...optionalParams: unknown[]): void {
    this.delegate.verbose?.(...this.sanitize(message, optionalParams));
  }

  public warn(message: unknown, ...optionalParams: unknown[]): void {
    this.delegate.warn(...this.sanitize(message, optionalParams));
  }

  private sanitize(
    message: unknown,
    optionalParams: unknown[],
  ): [unknown, ...unknown[]] {
    return [
      redactSensitiveData(message),
      ...optionalParams.map(redactSensitiveData),
    ];
  }
}
