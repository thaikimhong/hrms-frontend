import { inject, signal } from '@angular/core';
import { finalize, Observable } from 'rxjs';
import { toApiError } from '../core/services/api.service';
import { NotificationService } from '../core/services/notification.service';

/**
 * The state of "delete, after asking", for one kind of record. Call it in an
 * injection context.
 */
export function deletion<T extends { id: number; name: string }>(
  remove: (id: number) => Observable<unknown>,
  done: (item: T) => void,
) {
  const notifications = inject(NotificationService);
  const pending = signal<T | null>(null);
  const busy = signal(false);
  const error = signal<string | null>(null);

  return {
    pending,
    busy,
    error,
    ask(item: T): void {
      error.set(null);
      notifications.clear();
      pending.set(item);
    },
    cancel(): void {
      pending.set(null);
    },
    confirm(): void {
      const item = pending();
      if (!item || busy()) {
        return;
      }

      busy.set(true);
      remove(item.id)
        .pipe(
          finalize(() => {
            busy.set(false);
            pending.set(null);
          }),
        )
        .subscribe({
          next: () => done(item),
          error: (failure: unknown) => error.set(toApiError(failure).message),
        });
    },
  };
}
