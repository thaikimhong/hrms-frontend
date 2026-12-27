import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('routes', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  const pages = [
    ['/dashboard', 'Dashboard'],
    ['/employees', 'Employees'],
    ['/departments', 'Departments'],
    ['/positions', 'Positions'],
    ['/leave-requests', 'Leave Requests'],
    ['/leave-types', 'Leave Types'],
    ['/holiday-groups', 'Holiday Groups'],
    ['/holidays', 'Holidays'],
  ];

  it.each(pages)('renders %s inside the admin shell', async (url, heading) => {
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();

    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('lte-sidebar')).not.toBeNull();
    expect(page.querySelector('h1')?.textContent).toContain(heading);
  });

  it('redirects unknown URLs to the dashboard', async () => {
    await RouterTestingHarness.create('/no-such-page');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });
});
