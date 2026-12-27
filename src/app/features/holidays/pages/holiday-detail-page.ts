import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDelete } from '../../../shared/components/confirm-delete';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { deletion } from '../../../shared/deletion';
import { HolidayGroupService } from '../../holiday-groups/services/holiday-group.service';
import { Holiday } from '../models/holiday.models';
import { HolidayService } from '../services/holiday.service';

@Component({
  selector: 'app-holiday-detail-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="holiday()?.name ?? 'Holiday'"
      [crumbs]="[{ label: 'Holidays', link: '/holidays' }, { label: 'Details' }]"
    >
      @if (auth.isAdmin() && holiday(); as item) {
        <div actions class="d-flex gap-2">
          <a class="btn btn-primary" routerLink="edit">Edit</a>
          <button type="button" class="btn btn-danger" (click)="remove.ask(item)">Delete</button>
        </div>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (holiday(); as item) {
        <div class="card">
          <dl class="card-body row mb-0">
            <dt class="col-sm-3">Name</dt>
            <dd class="col-sm-9 text-break">{{ item.name }}</dd>
            <dt class="col-sm-3">Holiday group</dt>
            <dd class="col-sm-9 text-break">{{ groupName() }}</dd>
            <dt class="col-sm-3">From</dt>
            <dd class="col-sm-9">{{ item.fromDate }}</dd>
            <dt class="col-sm-3">To</dt>
            <dd class="col-sm-9">{{ item.toDate }}</dd>
            <dt class="col-sm-3">Days (with weekends)</dt>
            <dd class="col-sm-9">{{ item.numberOfDays }}</dd>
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
export class HolidayDetailPage {
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly holidays = inject(HolidayService);
  private readonly groups = inject(HolidayGroupService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly data = rxResource({
    params: () => Number(this.id()),
    stream: ({ params }) =>
      forkJoin({ holiday: this.holidays.get(params), groups: this.groups.list() }),
  });

  protected readonly holiday = computed(() =>
    this.data.hasValue() ? this.data.value().holiday : undefined,
  );

  protected readonly groupName = computed(
    () =>
      this.data.value()?.groups.find((g) => g.id === this.holiday()?.holidayGroupId)?.name ?? '—',
  );

  protected readonly remove = deletion<Holiday>(
    (id) => this.holidays.delete(id),
    async (holiday) => {
      await this.router.navigateByUrl('/holidays');
      this.notifications.success(`Holiday ${holiday.name} was deleted.`);
    },
  );
}
