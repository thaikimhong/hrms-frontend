import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDelete } from '../../../shared/components/confirm-delete';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { deletion } from '../../../shared/deletion';
import { DepartmentService } from '../../departments/services/department.service';
import { Position } from '../models/position.models';
import { PositionService } from '../services/position.service';

@Component({
  selector: 'app-position-list-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page heading="Positions" [crumbs]="[{ label: 'Positions' }]">
      @if (auth.isAdmin()) {
        <a actions class="btn btn-primary" routerLink="new">
          <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>New position
        </a>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <div class="card">
          @if (data.value().positions.length) {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <caption class="visually-hidden">
                  Positions
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col" class="d-none d-sm-table-cell">Department</th>
                    <th scope="col" class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (position of data.value().positions; track position.id) {
                    <tr>
                      <td class="text-break">{{ position.name }}</td>
                      <td class="d-none d-sm-table-cell">{{ departmentName(position) }}</td>
                      <td class="text-end text-nowrap">
                        <a
                          class="btn btn-sm btn-outline-secondary"
                          [routerLink]="[position.id]"
                          [attr.aria-label]="'View ' + position.name"
                        >
                          <i class="bi bi-eye" aria-hidden="true"></i>
                        </a>
                        @if (auth.isAdmin()) {
                          <a
                            class="btn btn-sm btn-outline-primary ms-1"
                            [routerLink]="[position.id, 'edit']"
                            [attr.aria-label]="'Edit ' + position.name"
                          >
                            <i class="bi bi-pencil" aria-hidden="true"></i>
                          </a>
                          <button
                            type="button"
                            class="btn btn-sm btn-outline-danger ms-1"
                            [attr.aria-label]="'Delete ' + position.name"
                            (click)="remove.ask(position)"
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
            <p class="card-body text-body-secondary mb-0">There are no positions yet.</p>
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
export class PositionListPage {
  protected readonly auth = inject(AuthService);
  private readonly positions = inject(PositionService);
  private readonly departments = inject(DepartmentService);
  private readonly notifications = inject(NotificationService);

  protected readonly data = rxResource({
    stream: () =>
      forkJoin({ positions: this.positions.list(), departments: this.departments.list() }),
  });

  protected readonly remove = deletion<Position>(
    (id) => this.positions.delete(id),
    (position) => {
      this.notifications.success(`Position ${position.name} was deleted.`);
      this.data.reload();
    },
  );

  protected departmentName(position: Position): string {
    return this.data.value()?.departments.find((d) => d.id === position.departmentId)?.name ?? '—';
  }
}
