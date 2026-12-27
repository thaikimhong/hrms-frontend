import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDelete } from '../../../shared/components/confirm-delete';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { deletion } from '../../../shared/deletion';
import { LeaveType } from '../models/leave-type.models';
import { LeaveTypeService } from '../services/leave-type.service';

@Component({
  selector: 'app-leave-type-detail-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="type()?.name ?? 'Leave type'"
      [crumbs]="[{ label: 'Leave Types', link: '/leave-types' }, { label: 'Details' }]"
    >
      @if (auth.isAdmin() && type(); as item) {
        <div actions class="d-flex gap-2">
          <a class="btn btn-primary" routerLink="edit">Edit</a>
          <button type="button" class="btn btn-danger" (click)="remove.ask(item)">Delete</button>
        </div>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (type(); as item) {
        <div class="card">
          <dl class="card-body row mb-0">
            <dt class="col-sm-3">Name</dt>
            <dd class="col-sm-9 text-break">{{ item.name }}</dd>
            <dt class="col-sm-3">Description</dt>
            <dd class="col-sm-9 text-break">{{ item.description || '—' }}</dd>
            <dt class="col-sm-3">Paid</dt>
            <dd class="col-sm-9">{{ item.isPaid ? 'Yes' : 'No' }}</dd>
            <dt class="col-sm-3">Requires approval</dt>
            <dd class="col-sm-9">{{ item.requiresApproval ? 'Yes' : 'No' }}</dd>
          </dl>
        </div>
      }
    </app-page>

    <app-confirm-delete
      [name]="remove.pending()?.name"
      [busy]="remove.busy()"
      (confirmed)="remove.confirm()"
      (cancelled)="remove.cancel()"
    />
  `,
})
export class LeaveTypeDetailPage {
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly leaveTypes = inject(LeaveTypeService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly data = rxResource({
    params: () => Number(this.id()),
    stream: ({ params }) => this.leaveTypes.get(params),
  });

  protected readonly type = computed(() => (this.data.hasValue() ? this.data.value() : undefined));

  protected readonly remove = deletion<LeaveType>(
    (id) => this.leaveTypes.delete(id),
    async (type) => {
      await this.router.navigateByUrl('/leave-types');
      this.notifications.success(`Leave type ${type.name} was deleted.`);
    },
  );
}
