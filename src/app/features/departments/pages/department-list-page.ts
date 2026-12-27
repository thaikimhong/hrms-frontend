import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDelete } from '../../../shared/components/confirm-delete';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { deletion } from '../../../shared/deletion';
import { EmployeeService } from '../../employees/services/employee.service';
import { Department } from '../models/department.models';
import { DepartmentService } from '../services/department.service';

@Component({
  selector: 'app-department-list-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page heading="Departments" [crumbs]="[{ label: 'Departments' }]">
      @if (auth.isAdmin()) {
        <a actions class="btn btn-primary" routerLink="new">
          <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>New department
        </a>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <div class="card">
          @if (data.value().departments.length) {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <caption class="visually-hidden">
                  Departments
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    @if (seesPeople()) {
                      <th scope="col" class="d-none d-sm-table-cell">Manager</th>
                    }
                    <th scope="col" class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (department of data.value().departments; track department.id) {
                    <tr>
                      <td class="text-break">{{ department.name }}</td>
                      @if (seesPeople()) {
                        <td class="d-none d-sm-table-cell">{{ managerName(department) }}</td>
                      }
                      <td class="text-end text-nowrap">
                        <a
                          class="btn btn-sm btn-outline-secondary"
                          [routerLink]="[department.id]"
                          [attr.aria-label]="'View ' + department.name"
                        >
                          <i class="bi bi-eye" aria-hidden="true"></i>
                        </a>
                        @if (auth.isAdmin()) {
                          <a
                            class="btn btn-sm btn-outline-primary ms-1"
                            [routerLink]="[department.id, 'edit']"
                            [attr.aria-label]="'Edit ' + department.name"
                          >
                            <i class="bi bi-pencil" aria-hidden="true"></i>
                          </a>
                          <button
                            type="button"
                            class="btn btn-sm btn-outline-danger ms-1"
                            [attr.aria-label]="'Delete ' + department.name"
                            (click)="remove.ask(department)"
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
            <p class="card-body text-body-secondary mb-0">There are no departments yet.</p>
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
export class DepartmentListPage {
  protected readonly auth = inject(AuthService);
  private readonly departments = inject(DepartmentService);
  private readonly employees = inject(EmployeeService);
  private readonly notifications = inject(NotificationService);

  /** An EMPLOYEE may not read other users, so has no manager names to show. */
  protected readonly seesPeople = computed(() => this.auth.role() !== 'EMPLOYEE');

  protected readonly data = rxResource({
    stream: () =>
      forkJoin({
        departments: this.departments.list(),
        users: this.seesPeople() ? this.employees.list() : of([]),
      }),
  });

  protected readonly remove = deletion<Department>(
    (id) => this.departments.delete(id),
    (department) => {
      this.notifications.success(`Department ${department.name} was deleted.`);
      this.data.reload();
    },
  );

  protected managerName(department: Department): string {
    const { managerId } = department;
    if (managerId === null) {
      return '—';
    }
    // A MANAGER only receives the people of their own department.
    return (
      this.data.value()?.users.find((user) => user.id === managerId)?.name ?? `User #${managerId}`
    );
  }
}
