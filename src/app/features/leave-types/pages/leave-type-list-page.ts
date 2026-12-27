import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDelete } from '../../../shared/components/confirm-delete';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { deletion } from '../../../shared/deletion';
import { LeaveType } from '../models/leave-type.models';
import { LeaveTypeService } from '../services/leave-type.service';

@Component({
  selector: 'app-leave-type-list-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page heading="Leave Types" [crumbs]="[{ label: 'Leave Types' }]">
      @if (auth.isAdmin()) {
        <a actions class="btn btn-primary" routerLink="new">
          <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>New leave type
        </a>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <div class="card">
          @if (data.value().length) {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <caption class="visually-hidden">
                  Leave types
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col" class="d-none d-sm-table-cell">Paid</th>
                    <th scope="col" class="d-none d-md-table-cell">Requires approval</th>
                    <th scope="col" class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (type of data.value(); track type.id) {
                    <tr>
                      <td class="text-break">{{ type.name }}</td>
                      <td class="d-none d-sm-table-cell">{{ type.isPaid ? 'Yes' : 'No' }}</td>
                      <td class="d-none d-md-table-cell">
                        {{ type.requiresApproval ? 'Yes' : 'No' }}
                      </td>
                      <td class="text-end text-nowrap">
                        <a
                          class="btn btn-sm btn-outline-secondary"
                          [routerLink]="[type.id]"
                          [attr.aria-label]="'View ' + type.name"
                        >
                          <i class="bi bi-eye" aria-hidden="true"></i>
                        </a>
                        @if (auth.isAdmin()) {
                          <a
                            class="btn btn-sm btn-outline-primary ms-1"
                            [routerLink]="[type.id, 'edit']"
                            [attr.aria-label]="'Edit ' + type.name"
                          >
                            <i class="bi bi-pencil" aria-hidden="true"></i>
                          </a>
                          <button
                            type="button"
                            class="btn btn-sm btn-outline-danger ms-1"
                            [attr.aria-label]="'Delete ' + type.name"
                            (click)="remove.ask(type)"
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
            <p class="card-body text-body-secondary mb-0">There are no leave types yet.</p>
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
export class LeaveTypeListPage {
  protected readonly auth = inject(AuthService);
  private readonly leaveTypes = inject(LeaveTypeService);
  private readonly notifications = inject(NotificationService);

  protected readonly data = rxResource({ stream: () => this.leaveTypes.list() });

  protected readonly remove = deletion<LeaveType>(
    (id) => this.leaveTypes.delete(id),
    (type) => {
      this.notifications.success(`Leave type ${type.name} was deleted.`);
      this.data.reload();
    },
  );
}
