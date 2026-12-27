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
import { DepartmentService } from '../../departments/services/department.service';
import { PositionService } from '../../positions/services/position.service';
import { Employee, STATUS_BADGES } from '../models/employee.models';
import { EmployeeService } from '../services/employee.service';
import { RoleService } from '../services/role.service';

@Component({
  selector: 'app-employee-detail-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="employee()?.name ?? 'Employee'"
      [crumbs]="[{ label: 'Employees', link: '/employees' }, { label: 'Details' }]"
    >
      @if (auth.isAdmin() && employee(); as item) {
        <div actions class="d-flex gap-2">
          <a class="btn btn-primary" routerLink="edit">Edit</a>
          @if (item.id !== auth.user()?.id) {
            <button type="button" class="btn btn-danger" (click)="remove.ask(item)">
              Delete
            </button>
          }
        </div>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (employee(); as item) {
        <div class="card">
          <dl class="card-body row mb-0">
            <dt class="col-sm-3">Name</dt>
            <dd class="col-sm-9 text-break">{{ item.name }}</dd>
            <dt class="col-sm-3">Email</dt>
            <dd class="col-sm-9 text-break">{{ item.email }}</dd>
            <dt class="col-sm-3">Phone</dt>
            <dd class="col-sm-9">{{ item.phone || '—' }}</dd>
            <dt class="col-sm-3">Role</dt>
            <dd class="col-sm-9">{{ roleName() }}</dd>
            <dt class="col-sm-3">Department</dt>
            <dd class="col-sm-9">{{ departmentName() }}</dd>
            <dt class="col-sm-3">Position</dt>
            <dd class="col-sm-9">{{ positionName() }}</dd>
            <dt class="col-sm-3">Status</dt>
            <dd class="col-sm-9">
              <span class="badge" [class]="badges[item.status]">{{ item.status }}</span>
            </dd>
            @if (item.hireDate) {
              <dt class="col-sm-3">Hire date</dt>
              <dd class="col-sm-9">{{ item.hireDate }}</dd>
            }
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
export class EmployeeDetailPage {
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly employees = inject(EmployeeService);
  private readonly departments = inject(DepartmentService);
  private readonly positions = inject(PositionService);
  private readonly roles = inject(RoleService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly badges = STATUS_BADGES;

  protected readonly data = rxResource({
    params: () => Number(this.id()),
    stream: ({ params }) =>
      forkJoin({
        employee: this.employees.get(params),
        departments: this.departments.list(),
        positions: this.positions.list(),
        roles: this.roles.list(),
      }),
  });

  protected readonly employee = computed(() =>
    this.data.hasValue() ? this.data.value().employee : undefined,
  );

  protected readonly departmentName = computed(
    () =>
      this.data.value()?.departments.find((d) => d.id === this.employee()?.departmentId)?.name ??
      '—',
  );

  protected readonly positionName = computed(
    () =>
      this.data.value()?.positions.find((p) => p.id === this.employee()?.positionId)?.name ?? '—',
  );

  protected readonly roleName = computed(
    () => this.data.value()?.roles.find((r) => r.id === this.employee()?.roleId)?.name ?? '—',
  );

  protected readonly remove = deletion<Employee>(
    (id) => this.employees.delete(id),
    async (employee) => {
      await this.router.navigateByUrl('/employees');
      this.notifications.success(`Employee ${employee.name} was deleted.`);
    },
  );
}
