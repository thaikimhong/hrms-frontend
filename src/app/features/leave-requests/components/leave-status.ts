import { Component, computed, input } from '@angular/core';
import { LeaveStatus } from '../models/leave-request.models';

/** Colour, icon and word, so that the colour is never the only signal. */
const STYLES: Record<LeaveStatus, string[]> = {
  PENDING: ['text-bg-warning', 'bi-hourglass-split'],
  APPROVED: ['text-bg-success', 'bi-check-circle'],
  REJECTED: ['text-bg-danger', 'bi-x-circle'],
  CANCELLED: ['text-bg-secondary', 'bi-slash-circle'],
};

@Component({
  selector: 'app-leave-status',
  template: `
    <span class="badge" [class]="style()[0]">
      <i class="bi me-1" [class]="style()[1]" aria-hidden="true"></i>{{ status() }}
    </span>
  `,
})
export class LeaveStatusBadge {
  readonly status = input.required<LeaveStatus>();
  protected readonly style = computed(() => STYLES[this.status()]);
}
