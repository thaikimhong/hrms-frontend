import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE_URL } from '../../core/api.config';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let element: HTMLElement;
  let http: HttpTestingController;
  let url: string;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    url = `${TestBed.inject(API_BASE_URL)}/auth/login`;
    fixture = TestBed.createComponent(LoginPage);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  async function submit(email: string, password: string) {
    for (const [id, value] of Object.entries({ email, password })) {
      const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  async function answer(status: number, error: object, headers?: Record<string, string>) {
    http.expectOne(url).flush({ error }, { status, statusText: 'x', headers });
    await fixture.whenStable();
  }

  const alert = () => element.querySelector('[role=alert]')?.textContent?.trim();

  it('validates before calling the API', async () => {
    await submit('not-an-email', '');

    expect(element.textContent).toContain('Enter a valid email address.');
    expect(element.textContent).toContain('Enter your password.');
    http.verify();
  });

  it('shows the message for wrong credentials', async () => {
    await submit('a@example.com', 'wrong');
    await answer(401, { message: 'Invalid email or password.' });

    expect(alert()).toBe('Invalid email or password.');
  });

  it('shows field errors from the API', async () => {
    await submit('a@example.com', 'x');
    await answer(422, {
      message: 'Validation failed.',
      fields: { email: 'Must be a valid email address.' },
    });

    expect(element.querySelector('#email-error')?.textContent).toContain('Must be a valid');
  });

  it('says how long to wait after too many attempts', async () => {
    await submit('a@example.com', 'x');
    await answer(429, { message: 'Too many attempts.' }, { 'Retry-After': '840' });

    expect(alert()).toBe('Too many sign-in attempts. Try again in 14 minute(s).');
  });

  it('ignores a second submit while the first is running', async () => {
    await submit('a@example.com', 'x');
    await submit('a@example.com', 'x');

    expect(element.querySelector<HTMLButtonElement>('[type=submit]')!.disabled).toBe(true);
    await answer(500, { message: 'Internal server error.' });
    http.verify();
  });
});
