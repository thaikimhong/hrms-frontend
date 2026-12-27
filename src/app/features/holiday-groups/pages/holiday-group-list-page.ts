import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDelete } from '../../../shared/components/confirm-delete';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { deletion } from '../../../shared/deletion';
import { HolidayGroup } from '../models/holiday-group.models';
import { HolidayGroupService } from '../services/holiday-group.service';

@Component({
  selector: 'app-holiday-group-list-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page heading="Holiday Groups" [crumbs]="[{ label: 'Holiday Groups' }]">
      @if (auth.isAdmin()) {
        <a actions class="btn btn-primary" routerLink="new">
          <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>New holiday group
        </a>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <div class="card">
          @if (sorted().length) {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <caption class="visually-hidden">
                  Holiday groups
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Year</th>
                    <th scope="col" class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (group of sorted(); track group.id) {
                    <tr>
                      <td class="text-break">{{ group.name }}</td>
                      <td>{{ group.year }}</td>
                      <td class="text-end text-nowrap">
                        <a
                          class="btn btn-sm btn-outline-secondary"
                          [routerLink]="[group.id]"
                          [attr.aria-label]="'View ' + group.name"
                        >
                          <i class="bi bi-eye" aria-hidden="true"></i>
                        </a>
                        @if (auth.isAdmin()) {
                          <a
                            class="btn btn-sm btn-outline-primary ms-1"
                            [routerLink]="[group.id, 'edit']"
                            [attr.aria-label]="'Edit ' + group.name"
                          >
                            <i class="bi bi-pencil" aria-hidden="true"></i>
                          </a>
                          <button
                            type="button"
                            class="btn btn-sm btn-outline-danger ms-1"
                            [attr.aria-label]="'Delete ' + group.name"
                            (click)="remove.ask(group)"
                          >
                            <i class="bi bi-trash" aria-hidden="true"></i>
                          </button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <p class="card-body text-body-secondary mb-0">There are no holiday groups yet.</p>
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
export class HolidayGroupListPage {
  protected readonly auth = inject(AuthService);
  private readonly groups = inject(HolidayGroupService);
  private readonly notifications = inject(NotificationService);

  protected readonly data = rxResource({ stream: () => this.groups.list() });

  /** Latest year first. */
  protected readonly sorted = computed(() =>
    this.data.hasValue()
      ? [...this.data.value()].sort((a, b) => b.year - a.year || a.name.localeCompare(b.name))
      : [],
  );

  protected readonly remove = deletion<HolidayGroup>(
    (id) => this.groups.delete(id),
    (group) => {
      this.notifications.success(`Holiday group ${group.name} was deleted.`);
      this.data.reload();
    },
  );
}
