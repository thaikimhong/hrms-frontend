import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

/**
 * The signed-in user and the sign-out action. Uses the browser's own popover,
 * which closes on Escape and outside clicks without Bootstrap's JavaScript.
 */
@Component({
  selector: 'app-user-menu',
  imports: [RouterLink],
  template: `
    @if (auth.user(); as user) {
      <button type="button" class="nav-link rounded p-2" popovertarget="user-menu">
        <i class="bi bi-person-circle me-1" aria-hidden="true"></i>
        <span class="d-none d-sm-inline">{{ user.name }}</span>
        <span class="visually-hidden d-sm-none">Account</span>
      </button>

      <div #menu id="user-menu" popover class="card shadow p-3">
        <p class="fw-semibold mb-0">{{ user.name }}</p>
        <p class="text-body-secondary mb-2">{{ user.email }}</p>
        <p class="mb-3">
          <span class="badge text-bg-primary">{{ user.role }}</span>
        </p>
        <a class="btn btn-primary mb-2" routerLink="/profile" (click)="menu.hidePopover()">
          My profile
        </a>
        <button
          type="button"
          class="btn btn-outline-danger"
          [disabled]="signingOut()"
          (click)="signOut()"
        >
          Sign out
        </button>
      </div>
    }
  `,
  styles: `
    [popover] {
      position: fixed;
      inset: 3.5rem 0.5rem auto auto;
      margin: 0;
      min-width: 14rem;
      max-width: calc(100vw - 1rem);
      overflow-wrap: anywhere;
    }
    [popover]:not(:popover-open) {
      display: none;
    }
  `,
})
export class UserMenu {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly signingOut = signal(false);

  protected signOut(): void {
    this.signingOut.set(true);
    this.auth.logout().subscribe({ complete: () => this.router.navigateByUrl('/login') });
  }
}
