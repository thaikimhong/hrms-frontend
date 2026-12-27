import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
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
  selector: 'app-department-detail-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="department()?.name ?? 'Department'"
      [crumbs]="[{ label: 'Departments', link: '/departments' }, { label: 'Details' }]"
    >
      @if (auth.isAdmin() && department(); as item) {
        <div actions class="d-flex gap-2">
          <a class="btn btn-primary" routerLink="edit">Edit</a>
          <button type="button" class="btn btn-danger" (click)="remove.ask(item)">
            Delete
          </button>
        </div>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (department(); as item) {
        <div class="card">
          <dl class="card-body row mb-0">
            <dt class="col-sm-3">Name</dt>
            <dd class="col-sm-9 text-break">{{ item.name }}</dd>
            <dt class="col-sm-3">Manager</dt>
            <dd class="col-sm-9">{{ managerName() }}</dd>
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
export class DepartmentDetailPage {
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly departments = inject(DepartmentService);
  private readonly employees = inject(EmployeeService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly data = rxResource({
    params: () => Number(this.id()),
    stream: ({ params }) =>
      forkJoin({
        department: this.departments.get(params),
        users: this.auth.role() === 'EMPLOYEE' ? of([]) : this.employees.list(),
      }),
  });

  protected readonly department = computed(() =>
    this.data.hasValue() ? this.data.value().department : undefined,
  );

  protected readonly managerName = computed(() => {
    const managerId = this.department()?.managerId;
    if (managerId == null) {
      return 'No manager';
    }
    const manager = this.data.value()?.users.find((user) => user.id === managerId);
    return manager?.name ?? `User #${managerId}`;
  });

  protected readonly remove = deletion<Department>(
    (id) => this.departments.delete(id),
    async (department) => {
      await this.router.navigateByUrl('/departments');
      this.notifications.success(`Department ${department.name} was deleted.`);
    },
  );
}
