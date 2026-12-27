import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ApiError, toApiError } from '../../core/services/api.service';

type Field = 'email' | 'password';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  template: `
    <h1 class="h5 text-center mb-3">Sign in</h1>

    @if (error(); as message) {
      <div class="alert alert-danger" role="alert">{{ message }}</div>
    } @else if (auth.restoreFailed()) {
      <div class="alert alert-warning" role="alert">
        Your session could not be checked. Reload the page to try again.
      </div>
    }

    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <div class="mb-3">
        <label class="form-label" for="email">Email</label>
        <input
          id="email"
          type="email"
          class="form-control"
          formControlName="email"
          autocomplete="username"
          required
          [class.is-invalid]="fieldError('email')"
          [attr.aria-invalid]="!!fieldError('email')"
          [attr.aria-describedby]="fieldError('email') ? 'email-error' : null"
        />
        @if (fieldError('email'); as message) {
          <div id="email-error" class="invalid-feedback">{{ message }}</div>
        }
      </div>

      <div class="mb-3">
        <label class="form-label" for="password">Password</label>
        <div class="input-group has-validation">
          <input
            id="password"
            class="form-control"
            formControlName="password"
            autocomplete="current-password"
            required
            [type]="showPassword() ? 'text' : 'password'"
            [class.is-invalid]="fieldError('password')"
            [attr.aria-invalid]="!!fieldError('password')"
            [attr.aria-describedby]="fieldError('password') ? 'password-error' : null"
          />
          <button
            type="button"
            class="btn btn-outline-secondary"
            aria-label="Show password"
            [attr.aria-pressed]="showPassword()"
            (click)="showPassword.set(!showPassword())"
          >
            <i
              class="bi"
              [class]="showPassword() ? 'bi-eye-slash' : 'bi-eye'"
              aria-hidden="true"
            ></i>
          </button>
          @if (fieldError('password'); as message) {
            <div id="password-error" class="invalid-feedback">{{ message }}</div>
          }
        </div>
      </div>

      <button type="submit" class="btn btn-primary w-100" [disabled]="submitting()">
        @if (submitting()) {
          <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          Signing in…
        } @else {
          Sign in
        }
      </button>
    </form>
  `,
})
export class LoginPage {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected readonly submitting = signal(false);
  protected readonly submitted = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly error = signal<string | null>(null);
  private readonly serverFields = signal<Record<string, string>>({});

  /** The problem with a field: the browser-side check first, then what the API said. */
  protected fieldError(field: Field): string | null {
    const control = this.form.controls[field];

    if (this.submitted() || control.touched) {
      if (control.hasError('required')) {
        return field === 'email' ? 'Enter your email.' : 'Enter your password.';
      }
      if (control.hasError('email')) {
        return 'Enter a valid email address.';
      }
    }

    return this.serverFields()[field] ?? null;
  }

  protected submit(): void {
    if (this.submitting()) {
      return;
    }

    this.submitted.set(true);
    this.error.set(null);
    this.serverFields.set({});

    if (this.form.invalid) {
      const first = this.form.controls.email.invalid ? '#email' : '#password';
      this.host.nativeElement.querySelector<HTMLElement>(first)?.focus();
      return;
    }

    this.submitting.set(true);
    this.auth
      .login(this.form.getRawValue())
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          this.router.navigateByUrl(returnUrl ?? '/dashboard');
        },
        error: (error: unknown) => this.showError(error),
      });
  }

  private showError(response: unknown): void {
    const error: ApiError = toApiError(response);
    this.serverFields.set(error.fields);

    if (error.status === 429) {
      const seconds = Number(retryAfter(response));
      const wait = seconds > 0 ? `${Math.ceil(seconds / 60)} minute(s)` : 'a while';
      this.error.set(`Too many sign-in attempts. Try again in ${wait}.`);
    } else {
      this.error.set(error.message);
    }
  }
}

function retryAfter(error: unknown): string | null {
  return (
    (error as { headers?: { get(name: string): string | null } }).headers?.get('Retry-After') ??
    null
  );
}
