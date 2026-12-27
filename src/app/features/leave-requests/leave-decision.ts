import { computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { toApiError } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';
import { LeaveAction, LeaveRequest } from './models/leave-request.models';
import { LeaveRequestService } from './services/leave-request.service';

const TEXT = {
  approve: {
    heading: 'Approve this leave request?',
    confirmLabel: 'Approve',
    busyLabel: 'Approving…',
    confirmClass: 'btn-success',
    done: 'approved',
  },
  reject: {
    heading: 'Reject this leave request?',
    confirmLabel: 'Reject',
    busyLabel: 'Rejecting…',
    confirmClass: 'btn-danger',
    done: 'rejected',
  },
  cancel: {
    heading: 'Cancel this leave request?',
    confirmLabel: 'Cancel request',
    busyLabel: 'Cancelling…',
    confirmClass: 'btn-danger',
    done: 'cancelled',
  },
} as const;

/**
 * The state of "approve, reject or cancel, after asking". `reload` runs after
 * success and after failure: a refusal often means the request has changed.
 * Call it in an injection context.
 */
export function leaveDecision(reload: () => void) {
  const requests = inject(LeaveRequestService);
  const notifications = inject(NotificationService);
  const pending = signal<{ id: number; action: LeaveAction; summary: string } | null>(null);
  const busy = signal(false);
  const error = signal<string | null>(null);
  const text = computed(() => TEXT[pending()?.action ?? 'approve']);

  return {
    pending,
    busy,
    error,
    text,
    ask(request: LeaveRequest, action: LeaveAction, summary: string): void {
      error.set(null);
      notifications.clear();
      pending.set({ id: request.id, action, summary });
    },
    dismiss(): void {
      pending.set(null);
    },
    confirm(): void {
      const item = pending();
      if (!item || busy()) {
        return;
      }

      busy.set(true);
      requests
        .act(item.id, item.action)
        .pipe(
          finalize(() => {
            busy.set(false);
            pending.set(null);
            reload();
          }),
        )
        .subscribe({
          next: () => notifications.success(`Leave request was ${TEXT[item.action].done}.`),
          error: (failure: unknown) => error.set(toApiError(failure).message),
        });
    },
  };
}
