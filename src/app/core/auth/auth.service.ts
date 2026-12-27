import { computed, inject, Service, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, tap } from 'rxjs';
import { ApiService, toApiError } from '../services/api.service';
import { Credentials, CurrentUser, Session } from './auth.models';

export const TOKEN_KEY = 'hrms.token';

/** The single owner of the authentication state. */
@Service()
export class AuthService {
  private readonly api = inject(ApiService);

  private readonly tokenState = signal(readToken());
  private readonly userState = signal<CurrentUser | null>(null);
  private readonly restoreFailedState = signal(false);

  readonly token = this.tokenState.asReadonly();
  readonly user = this.userState.asReadonly();
  readonly role = computed(() => this.userState()?.role ?? null);
  readonly isAuthenticated = computed(() => this.userState() !== null);
  readonly isAdmin = computed(() => this.role() === 'ADMIN');
  /** A stored session could not be checked, e.g. because the server is down. */
  readonly restoreFailed = this.restoreFailedState.asReadonly();

  login(credentials: Credentials): Observable<CurrentUser> {
    return this.api.post<Session>('/auth/login', credentials).pipe(
      tap((session) => {
        writeToken(session.token);
        this.tokenState.set(session.token);
        this.userState.set(session.user);
        this.restoreFailedState.set(false);
      }),
      map((session) => session.user),
    );
  }

  /**
   * The signed-in user, asking the API once after a page reload. Emits null when
   * there is no usable session. Never errors, so that guards can rely on it.
   */
  ensureUser(): Observable<CurrentUser | null> {
    if (this.userState() || !this.tokenState()) {
      return of(this.userState());
    }

    return this.api.get<CurrentUser>('/auth/me').pipe(
      tap((user) => {
        this.userState.set(user);
        this.restoreFailedState.set(false);
      }),
      catchError((error: unknown) => {
        // A rejected token is cleared by the interceptor. Any other failure says
        // nothing about the token, so it is kept for the next attempt.
        this.restoreFailedState.set(toApiError(error).status !== 401);
        return of(null);
      }),
    );
  }

  /** Loads the signed-in user again, after their own record was changed. */
  refreshUser(): Observable<void> {
    return this.api.get<CurrentUser>('/auth/me').pipe(
      tap((user) => this.userState.set(user)),
      map(() => undefined),
      // The change itself succeeded; the header catches up on the next reload.
      catchError(() => of(undefined)),
    );
  }

  /** Ends the session here even if the server cannot be told. */
  logout(): Observable<void> {
    return this.api.post<void>('/auth/logout', null).pipe(
      catchError(() => of(undefined)),
      finalize(() => this.clearSession()),
    );
  }

  clearSession(): void {
    writeToken(null);
    this.tokenState.set(null);
    this.userState.set(null);
    this.restoreFailedState.set(false);
  }
}

// Storage can be unavailable (blocked by the browser). The session then lasts
// until the page is reloaded.
function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // See above.
  }
}
