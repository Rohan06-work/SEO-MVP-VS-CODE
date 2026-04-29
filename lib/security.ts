export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function parseRequestBody<T>(value: unknown): T {
  if (!value || typeof value !== 'object') {
    throw new ApiError('Invalid request payload.', 400);
  }

  return value as T;
}

export function requireString(
  value: unknown,
  fieldName: string,
  options?: {
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
  }
): string {
  if (typeof value !== 'string') {
    throw new ApiError(`${fieldName} must be a string.`, 400);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new ApiError(`${fieldName} is required.`, 400);
  }

  if (options?.minLength && trimmed.length < options.minLength) {
    throw new ApiError(`${fieldName} must be at least ${options.minLength} characters.`, 400);
  }

  if (options?.maxLength && trimmed.length > options.maxLength) {
    throw new ApiError(`${fieldName} must be at most ${options.maxLength} characters.`, 400);
  }

  if (options?.pattern && !options.pattern.test(trimmed)) {
    throw new ApiError(`${fieldName} has an invalid format.`, 400);
  }

  return trimmed;
}

export function requireUuid(value: unknown, fieldName: string): string {
  return requireString(value, fieldName, {
    pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  });
}

export function requireHttpUrl(value: unknown, fieldName: string): string {
  const input = requireString(value, fieldName, { maxLength: 2048 });

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new ApiError(`${fieldName} must be a valid URL.`, 400);
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new ApiError(`${fieldName} must start with http:// or https://.`, 400);
  }

  return url.toString();
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof Error) {
    const message = error.message || 'Request failed.';
    const normalized = message.toLowerCase();

    if (normalized.includes('limit')) {
      return new ApiError(message, 429);
    }

    if (
      normalized.includes('required') ||
      normalized.includes('invalid') ||
      normalized.includes('not found') ||
      normalized.includes('unauthorized') ||
      normalized.includes('must be') ||
      normalized.includes('unable to fetch')
    ) {
      return new ApiError(message, 400);
    }

    return new ApiError('Unexpected server error.', 500);
  }

  return new ApiError('Unexpected server error.', 500);
}
