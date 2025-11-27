import { HttpErrorResponse } from '@angular/common/http';

export function formatHttpError(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (error instanceof HttpErrorResponse) {
    const serverMessage = (error.error as { message?: string })?.message;
    return serverMessage ?? error.message ?? fallback;
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
}
