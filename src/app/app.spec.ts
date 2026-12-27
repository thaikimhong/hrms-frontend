import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { testUser } from '../testing/users';
import { routes } from './app.routes';
import { API_BASE_URL } from './core/api.config';
import { Role } from './core/auth/auth.models';
import { TOKEN_KEY } from './core/auth/auth.service';
import { authInterceptor } from './core/interceptors/auth.interceptor';

describe('routes', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  /** Opens a URL as after a page reload with a stored token. */
  async function open(url: string, role: Role) {
    sessionStorage.setItem(TOKEN_KEY, 'stored-token');
    const harness = await RouterTestingHarness.create();
    const navigation = harness.navigateByUrl(url);
    const http = TestBed.inject(HttpTestingController);
    const me = await vi.waitFor(() => http.expectOne(`${TestBed.inject(API_BASE_URL)}/auth/me`));
    me.flush({ data: testUser(role) });
    await navigation;
    // Answer the page's own requests with empty lists, or it never becomes stable.
    harness.detectChanges();
    http.match(() => true).forEach((request) => request.flush({ data: [] }));
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  const menu = (page: HTMLElement) =>
    Array.from(page.querySelectorAll('.sidebar-menu a'), (a) => a.getAttribute('href'));

  const shared = [
    ['/dashboard', 'Dashboard'],
    ['/profile', 'My profile'],
    ['/departments', 'Departments'],
    ['/positions', 'Positions'],
    ['/leave-requests', 'Leave Requests'],
    ['/leave-types', 'Leave Types'],
    ['/holiday-groups', 'Holiday Groups'],
    ['/holidays', 'Holidays'],
  ];

  it.each(shared)('lets an EMPLOYEE open %s', async (url, heading) => {
    const page = await open(url, 'EMPLOYEE');

    expect(page.querySelector('h1')?.textContent).toContain(heading);
  });

  it.each(['ADMIN', 'MANAGER'] as const)('shows Employees to %s', async (role) => {
    const page = await open('/employees', role);

    expect(page.querySelector('h1')?.textContent).toContain('Employees');
    expect(menu(page)).toContain('/employees');
    expect(menu(page)).toHaveLength(8);
  });

  it('keeps an EMPLOYEE off the Employees page and out of the menu', async () => {
    const page = await open('/employees', 'EMPLOYEE');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(menu(page)).not.toContain('/employees');
    expect(menu(page)).toHaveLength(7);
  });

  it('shows the signed-in user in the header', async () => {
    const page = await open('/dashboard', 'MANAGER');

    expect(page.querySelector('app-user-menu')?.textContent).toContain('Test User');
    expect(page.querySelector('app-user-menu')?.textContent).toContain('test@example.com');
    expect(page.querySelector('app-user-menu')?.textContent).toContain('MANAGER');
  });

  it('sends a visitor without a token to sign in, keeping the URL', async () => {
    await RouterTestingHarness.create('/leave-types');

    expect(TestBed.inject(Router).url).toBe('/login?returnUrl=%2Fleave-types');
    TestBed.inject(HttpTestingController).verify();
  });
});
