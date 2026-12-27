import { Component, computed, input, Signal } from '@angular/core';
import { toApiError } from '../../core/services/api.service';

interface Loadable {
  isLoading: Signal<boolean>;
  error: Signal<Error | undefined>;
  hasValue(): boolean;
  reload(): boolean;
}

/** The loading spinner and the load error, with a retry, of a resource. */
@Component({
  selector: 'app-load-state',
  template: `
    @if (resource().isLoading() && !resource().hasValue()) {
      <div class="text-center py-5" role="status">
        <span class="spinner-border text-primary" aria-hidden="true"></span>
        <span class="visually-hidden">Loading</span>
      </div>
    } @else if (message()) {
      <div class="alert alert-danger d-flex flex-wrap align-items-center gap-3" role="alert">
        <span>{{ message() }}</span>
        <button type="button" class="btn btn-sm btn-danger ms-auto" (click)="retry()">
          Try again
        </button>
      </div>
    }
  `,
})
export class LoadState {
  readonly resource = input.required<Loadable>();
  protected readonly message = computed(() => {
    const error = this.resource().error();
    return error ? toApiError(error).message : null;
  });

  protected retry(): void {
    this.resource().reload();
  }
}
