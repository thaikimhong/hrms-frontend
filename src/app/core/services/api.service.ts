import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../api.config';

/** What the API sends for a failed request: {"error": {"message", "fields"?}}. */
export interface ApiError {
  status: number;
  message: string;
  fields: Record<string, string>;
}

/** HTTP against the HRMS API: adds the base URL and unwraps the {"data"} envelope. */
@Service()
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  get<T>(path: string): Observable<T> {
    return this.http.get<{ data: T }>(this.baseUrl + path).pipe(map((body) => body.data));
  }

  post<T>(path: string, payload: unknown): Observable<T> {
    // A 204 response has no body at all.
    return this.http
      .post<{ data: T } | null>(this.baseUrl + path, payload)
      .pipe(map((body) => body?.data as T));
  }

  put<T>(path: string, payload: unknown): Observable<T> {
    return this.http.put<{ data: T }>(this.baseUrl + path, payload).pipe(map((body) => body.data));
  }

  delete(path: string): Observable<void> {
    return this.http.delete<void>(this.baseUrl + path);
  }
}

/** Turns any failed request into one shape, with a message that is safe to show. */
export function toApiError(failure: unknown): ApiError {
  // Resources wrap anything that is not an Error and keep the original as the cause.
  const error =
    failure instanceof Error && failure.cause instanceof HttpErrorResponse
      ? failure.cause
      : failure;
  const status = error instanceof HttpErrorResponse ? error.status : 0;
  const body = error instanceof HttpErrorResponse ? error.error?.error : undefined;
  const fallback =
    status === 0
      ? 'Could not reach the server. Check your connection and try again.'
      : 'Something went wrong. Please try again.';

  return { status, message: body?.message ?? fallback, fields: body?.fields ?? {} };
}
