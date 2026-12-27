import { Component, input, output } from '@angular/core';
import { ConfirmDialog } from './confirm-dialog';

/** The confirmation asked before a record is deleted. */
@Component({
  selector: 'app-confirm-delete',
  imports: [ConfirmDialog],
  template: `
    <app-confirm-dialog
      [open]="name() !== undefined"
      [heading]="'Delete ' + name() + '?'"
      message="This cannot be undone."
      confirmLabel="Delete"
      busyLabel="Deleting…"
      confirmClass="btn-danger"
      [busy]="busy()"
      (confirmed)="confirmed.emit()"
      (cancelled)="cancelled.emit()"
    />
  `,
})
export class ConfirmDelete {
  /** What is about to be deleted; the dialog is open while this is set. */
  readonly name = input<string>();
  readonly busy = input(false);
  readonly confirmed = output();
  readonly cancelled = output();
}
