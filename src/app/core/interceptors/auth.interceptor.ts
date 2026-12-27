import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from '../api.config';
import { AuthService } from '../auth/auth.service';

/** Sends the token to the HRMS API, and only there; ends the session on 401. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const baseUrl = inject(API_BASE_URL);
  const auth = inject(AuthService);
  const router = inject(Router);

  // A 401 from sign-in means wrong credentials, not an expired session.
  if (!request.url.startsWith(`${baseUrl}/`) || request.url === `${baseUrl}/auth/login`) {
    return next(request);
  }

  const token = auth.token();
  const authorized = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(authorized).pipe(
    catchError((error: unknown) => {
      // The token check keeps a late answer to an old session from ending a new
      // one, and makes several failing requests redirect only once.
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        token &&
        token === auth.token()
      ) {
        auth.clearSession();

        // While restoring a session the guard redirects, keeping the requested URL.
        if (request.url !== `${baseUrl}/auth/me`) {
          router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
        }
      }

      return throwError(() => error);
    }),
  );
};
