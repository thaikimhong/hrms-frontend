import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { testUser } from '../../../testing/users';
import { API_BASE_URL } from '../api.config';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { ApiService } from '../services/api.service';
import { AuthService, TOKEN_KEY } from './auth.service';

describe('AuthService and authInterceptor', () => {
  let base: string;
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  function setUp(storedToken?: string): AuthService {
    sessionStorage.clear();
    if (storedToken) {
      sessionStorage.setItem(TOKEN_KEY, storedToken);
    }
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    base = TestBed.inject(API_BASE_URL);
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    return TestBed.inject(AuthService);
  }

  afterEach(() => http.verify());

  const get = (url: string) => TestBed.inject(ApiService).get(url);
  const fail = { error: { message: 'no' } };

  it('stores only the token after signing in', async () => {
    const auth = setUp();
    const done = firstValueFrom(auth.login({ email: 'a@example.com', password: 'secret123' }));

    const request = http.expectOne(`${base}/auth/login`);
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({ data: { token: 't1', user: testUser('ADMIN') } });
    await done;

    expect(auth.role()).toBe('ADMIN');
    expect(Object.entries(sessionStorage)).toEqual([[TOKEN_KEY, 't1']]);
  });

  it('restores the user from /auth/me using the stored token', async () => {
    const auth = setUp('t1');
    const done = firstValueFrom(auth.ensureUser());

    const request = http.expectOne(`${base}/auth/me`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer t1');
    request.flush({ data: testUser('EMPLOYEE') });

    expect((await done)?.role).toBe('EMPLOYEE');
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('drops a rejected token and leaves the redirect to the guard', async () => {
    const auth = setUp('stale');
    const done = firstValueFrom(auth.ensureUser());
    http.expectOne(`${base}/auth/me`).flush(fail, { status: 401, statusText: 'Unauthorized' });

    expect(await done).toBeNull();
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(auth.restoreFailed()).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('keeps the token when the server cannot be reached', async () => {
    const auth = setUp('t1');
    const done = firstValueFrom(auth.ensureUser());
    http.expectOne(`${base}/auth/me`).flush(null, { status: 502, statusText: 'Bad Gateway' });

    expect(await done).toBeNull();
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe('t1');
    expect(auth.restoreFailed()).toBe(true);
  });

  it('redirects once when several requests answer 401', () => {
    const auth = setUp('t1');
    get('/departments').subscribe({ error: () => undefined });
    get('/positions').subscribe({ error: () => undefined });

    for (const path of ['departments', 'positions']) {
      http.expectOne(`${base}/${path}`).flush(fail, { status: 401, statusText: 'Unauthorized' });
    }

    expect(auth.token()).toBeNull();
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it.each([403, 429, 500])('stays signed in after a %i', (status) => {
    const auth = setUp('t1');
    get('/departments').subscribe({ error: () => undefined });
    http.expectOne(`${base}/departments`).flush(fail, { status, statusText: 'x' });

    expect(auth.token()).toBe('t1');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('never sends the token outside the API', () => {
    setUp('t1');
    const client = TestBed.inject(HttpClient);

    for (const url of ['https://example.com/data', `${base}-other/x`]) {
      client.get(url).subscribe();
      const request = http.expectOne(url);
      expect(request.request.headers.has('Authorization')).toBe(false);
      request.flush({});
    }
  });

  it.each([204, 500])('clears the session on logout when the API answers %i', async (status) => {
    const auth = setUp('t1');
    const done = firstValueFrom(auth.logout());
    const request = http.expectOne(`${base}/auth/logout`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer t1');
    request.flush(null, { status, statusText: 'x' });
    await done;

    expect(auth.token()).toBeNull();
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});
