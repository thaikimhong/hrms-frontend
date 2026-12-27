import { inject, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs';

/** A success message shown by the admin layout until the next navigation. */
@Service()
export class NotificationService {
  private readonly state = signal<string | null>(null);
  readonly message = this.state.asReadonly();

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationStart),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.clear());
  }

  success(message: string): void {
    this.state.set(message);
  }

  clear(): void {
    this.state.set(null);
  }
}
