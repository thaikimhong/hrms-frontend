import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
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
  selector: 'app-holiday-list-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page heading="Holidays" [crumbs]="[{ label: 'Holidays' }]">
      @if (auth.isAdmin()) {
        <a actions class="btn btn-primary" routerLink="new">
          <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>New holiday
        </a>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <div class="card">
          @if (rows().length) {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <caption class="visually-hidden">
                  Holidays by date
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col" class="d-none d-md-table-cell">Group</th>
                    <th scope="col">Dates</th>
                    <th scope="col" class="d-none d-sm-table-cell">Days</th>
                    <th scope="col" class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of rows(); track row.holiday.id) {
                    <tr>
                      <td class="text-break">{{ row.holiday.name }}</td>
                      <td class="d-none d-md-table-cell">{{ row.group }}</td>
                      <td>
                        <span class="d-block d-lg-inline text-nowrap">
                          {{ row.holiday.fromDate }}
                        </span>
                        <span class="d-block d-lg-inline text-nowrap">
                          to {{ row.holiday.toDate }}
                        </span>
                      </td>
                      <td class="d-none d-sm-table-cell">{{ row.holiday.numberOfDays }}</td>
                      <td class="text-end">
                        <div class="d-flex flex-wrap justify-content-end gap-1">
                          <a
                            class="btn btn-sm btn-outline-secondary"
                            [routerLink]="[row.holiday.id]"
                            [attr.aria-label]="'View ' + row.holiday.name"
                          >
                            <i class="bi bi-eye" aria-hidden="true"></i>
                          </a>
                          @if (auth.isAdmin()) {
                            <a
                              class="btn btn-sm btn-outline-primary"
                              [routerLink]="[row.holiday.id, 'edit']"
                              [attr.aria-label]="'Edit ' + row.holiday.name"
                            >
                              <i class="bi bi-pencil" aria-hidden="true"></i>
                            </a>
                            <button
                              type="button"
                              class="btn btn-sm btn-outline-danger"
                              [attr.aria-label]="'Delete ' + row.holiday.name"
                              (click)="remove.ask(row.holiday)"
                            >
                              <i class="bi bi-trash" aria-hidden="true"></i>
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <p class="card-body text-body-secondary mb-0">There are no holidays yet.</p>
          }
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
export class HolidayListPage {
  protected readonly auth = inject(AuthService);
  private readonly holidays = inject(HolidayService);
  private readonly groups = inject(HolidayGroupService);
  private readonly notifications = inject(NotificationService);

  protected readonly data = rxResource({
    stream: () => forkJoin({ holidays: this.holidays.list(), groups: this.groups.list() }),
  });

  protected readonly rows = computed(() => {
    if (!this.data.hasValue()) {
      return [];
    }
    const { holidays, groups } = this.data.value();

    return [...holidays]
      .sort((a, b) => a.fromDate.localeCompare(b.fromDate))
      .map((holiday) => ({
        holiday,
        group: groups.find((g) => g.id === holiday.holidayGroupId)?.name ?? '—',
      }));
  });

  protected readonly remove = deletion<Holiday>(
    (id) => this.holidays.delete(id),
    (holiday) => {
      this.notifications.success(`Holiday ${holiday.name} was deleted.`);
      this.data.reload();
    },
  );
}
