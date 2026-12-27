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
import { PositionService } from '../../positions/services/position.service';
import { Employee, STATUS_BADGES } from '../models/employee.models';
import { EmployeeService } from '../services/employee.service';

@Component({
  selector: 'app-employee-list-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page heading="Employees" [crumbs]="[{ label: 'Employees' }]">
      @if (auth.isAdmin()) {
        <a actions class="btn btn-primary" routerLink="new">
          <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>New employee
        </a>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <div class="card">
          @if (data.value().employees.length) {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <caption class="visually-hidden">
                  Employees
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col" class="d-none d-lg-table-cell">Email</th>
                    <th scope="col" class="d-none d-md-table-cell">Department</th>
                    <th scope="col" class="d-none d-md-table-cell">Position</th>
                    <th scope="col" class="d-none d-sm-table-cell">Status</th>
                    <th scope="col" class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (employee of data.value().employees; track employee.id) {
                    <tr>
                      <td class="text-break">{{ employee.name }}</td>
                      <td class="d-none d-lg-table-cell text-break">{{ employee.email }}</td>
                      <td class="d-none d-md-table-cell">{{ departmentName(employee) }}</td>
                      <td class="d-none d-md-table-cell">{{ positionName(employee) }}</td>
                      <td class="d-none d-sm-table-cell">
                        <span class="badge" [class]="badges[employee.status]">
                          {{ employee.status }}
                        </span>
                      </td>
                      <td class="text-end text-nowrap">
                        <a
                          class="btn btn-sm btn-outline-secondary"
                          [routerLink]="[employee.id]"
                          [attr.aria-label]="'View ' + employee.name"
                        >
                          <i class="bi bi-eye" aria-hidden="true"></i>
                        </a>
                        @if (auth.isAdmin()) {
                          <a
                            class="btn btn-sm btn-outline-primary ms-1"
                            [routerLink]="[employee.id, 'edit']"
                            [attr.aria-label]="'Edit ' + employee.name"
                          >
                            <i class="bi bi-pencil" aria-hidden="true"></i>
                          </a>
                          @if (employee.id !== auth.user()?.id) {
                            <button
                              type="button"
                              class="btn btn-sm btn-outline-danger ms-1"
                              [attr.aria-label]="'Delete ' + employee.name"
                              (click)="remove.ask(employee)"
                            >
                              <i class="bi bi-trash" aria-hidden="true"></i>
                            </button>
                          }
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <p class="card-body text-body-secondary mb-0">There are no employees to show.</p>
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
export class EmployeeListPage {
  protected readonly auth = inject(AuthService);
  private readonly employees = inject(EmployeeService);
  private readonly departments = inject(DepartmentService);
  private readonly positions = inject(PositionService);
  private readonly notifications = inject(NotificationService);

  protected readonly badges = STATUS_BADGES;

  protected readonly data = rxResource({
    stream: () =>
      forkJoin({
        employees: this.employees.list(),
        departments: this.departments.list(),
        positions: this.positions.list(),
      }),
  });

  protected readonly remove = deletion<Employee>(
    (id) => this.employees.delete(id),
    (employee) => {
      this.notifications.success(`Employee ${employee.name} was deleted.`);
      this.data.reload();
    },
  );

  protected departmentName(employee: Employee): string {
    return this.data.value()?.departments.find((d) => d.id === employee.departmentId)?.name ?? '—';
  }

  protected positionName(employee: Employee): string {
    return this.data.value()?.positions.find((p) => p.id === employee.positionId)?.name ?? '—';
  }
}
