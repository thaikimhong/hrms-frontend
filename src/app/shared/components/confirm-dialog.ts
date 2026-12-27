import { Component, effect, ElementRef, input, output, viewChild } from '@angular/core';

/** A native modal dialog: the browser traps focus and restores it on close. */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog
      #dialog
      class="card shadow p-0"
      aria-labelledby="confirm-title"
      (cancel)="dismiss($event)"
    >
      <div class="card-body">
        <h2 id="confirm-title" class="h5">{{ heading() }}</h2>
        <p class="mb-0 text-break">{{ message() }}</p>
      </div>
      <div class="card-footer d-flex justify-content-end gap-2">
        <button
          type="button"
          class="btn btn-secondary"
          [disabled]="busy()"
          (click)="cancelled.emit()"
        >
          {{ dismissLabel() }}
        </button>
        <button
          type="button"
          class="btn"
          [class]="confirmClass()"
          [disabled]="busy()"
          (click)="confirmed.emit()"
        >
          {{ busy() ? busyLabel() : confirmLabel() }}
        </button>
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      max-width: min(26rem, calc(100vw - 2rem));
      /* .card resets the native height, which would stretch the dialog to the viewport. */
      height: fit-content;
    }
    dialog:not([open]) {
      display: none;
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 0.5);
    }
  `,
})
export class ConfirmDialog {
  readonly open = input.required<boolean>();
  readonly heading = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly busyLabel = input.required<string>();
  readonly confirmClass = input('btn-primary');
  readonly dismissLabel = input('Cancel');
  readonly busy = input(false);
  readonly confirmed = output();
  readonly cancelled = output();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (!this.open()) {
        dialog.close?.();
      } else if (!dialog.open) {
        dialog.showModal?.();
      }
    });
  }

  /** Escape: let the owner decide, so that its state and the dialog stay in step. */
  protected dismiss(event: Event): void {
    event.preventDefault();
    if (!this.busy()) {
      this.cancelled.emit();
    }
  }
}
