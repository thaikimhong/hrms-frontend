import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDelete } from '../../../shared/components/confirm-delete';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { deletion } from '../../../shared/deletion';
import { HolidayGroup } from '../models/holiday-group.models';
import { HolidayGroupService } from '../services/holiday-group.service';

@Component({
  selector: 'app-holiday-group-detail-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="group()?.name ?? 'Holiday group'"
      [crumbs]="[{ label: 'Holiday Groups', link: '/holiday-groups' }, { label: 'Details' }]"
    >
      @if (auth.isAdmin() && group(); as item) {
        <div actions class="d-flex gap-2">
          <a class="btn btn-primary" routerLink="edit">Edit</a>
          <button type="button" class="btn btn-danger" (click)="remove.ask(item)">Delete</button>
        </div>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (group(); as item) {
        <div class="card">
          <dl class="card-body row mb-0">
            <dt class="col-sm-3">Name</dt>
            <dd class="col-sm-9 text-break">{{ item.name }}</dd>
            <dt class="col-sm-3">Year</dt>
            <dd class="col-sm-9">{{ item.year }}</dd>
            <dt class="col-sm-3">Description</dt>
            <dd class="col-sm-9 text-break">{{ item.description || '—' }}</dd>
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
export class HolidayGroupDetailPage {
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly groups = inject(HolidayGroupService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly data = rxResource({
    params: () => Number(this.id()),
    stream: ({ params }) => this.groups.get(params),
  });

  protected readonly group = computed(() => (this.data.hasValue() ? this.data.value() : undefined));

  protected readonly remove = deletion<HolidayGroup>(
    (id) => this.groups.delete(id),
    async (group) => {
      await this.router.navigateByUrl('/holiday-groups');
      this.notifications.success(`Holiday group ${group.name} was deleted.`);
    },
  );
}
