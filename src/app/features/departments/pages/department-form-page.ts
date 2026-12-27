import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  required,
  ValidationError,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom, forkJoin, of } from 'rxjs';
import { toApiError } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { errorOf, serverErrors } from '../../../shared/form-errors';
import { EmployeeService } from '../../employees/services/employee.service';
import { RoleService } from '../../employees/services/role.service';
import { DepartmentService } from '../services/department.service';

@Component({
  selector: 'app-department-form-page',
  imports: [FormField, FormRoot, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="id() ? 'Edit department' : 'New department'"
      [crumbs]="[{ label: 'Departments', link: '/departments' }, { label: id() ? 'Edit' : 'New' }]"
    >
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <form class="card" [formRoot]="departmentForm">
          <div class="card-body">
            @if (error(); as message) {
              <div class="alert alert-danger" role="alert">{{ message }}</div>
            }

            @let nameError = errorOf(departmentForm.name);
            <div class="mb-3">
              <label class="form-label" for="name">Name</label>
              <input
                id="name"
                class="form-control"
                [formField]="departmentForm.name"
                [class.is-invalid]="nameError"
                [attr.aria-describedby]="nameError ? 'name-error' : null"
              />
              @if (nameError) {
                <div id="name-error" class="invalid-feedback">{{ nameError }}</div>
              }
            </div>

            @if (id()) {
              @let managerError = errorOf(departmentForm.managerId);
              <div>
                <label class="form-label" for="managerId">Manager</label>
                <select
                  id="managerId"
                  class="form-select"
                  [formField]="departmentForm.managerId"
                  [class.is-invalid]="managerError"
                  aria-describedby="manager-help"
                >
                  <option value="">No manager</option>
                  @for (user of candidates(); track user.id) {
                    <option [value]="'' + user.id">{{ user.name }} ({{ user.email }})</option>
                  }
                </select>
                @if (managerError) {
                  <div class="invalid-feedback">{{ managerError }}</div>
                }
                <div id="manager-help" class="form-text">
                  Only active users of this department with the MANAGER role are listed.
                  @if (!candidates().length) {
                    There are none yet.
                  }
                </div>
              </div>
            } @else {
              <p class="form-text mb-0">
                A manager can be chosen after the department has employees.
              </p>
            }
          </div>
          <div class="card-footer d-flex gap-2">
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="departmentForm().submitting()"
            >
              {{ departmentForm().submitting() ? 'Saving…' : 'Save' }}
            </button>
            <a class="btn btn-secondary" routerLink="/departments">Cancel</a>
          </div>
        </form>
      }
    </app-page>
  `,
})
export class DepartmentFormPage {
  /** Absent when creating. */
  readonly id = input<string>();

  private readonly departments = inject(DepartmentService);
  private readonly employees = inject(EmployeeService);
  private readonly roles = inject(RoleService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly errorOf = errorOf;
  protected readonly error = signal<string | null>(null);

  protected readonly data = rxResource({
    params: () => ({ id: this.id() }),
    stream: ({ params }) =>
      forkJoin({
        department: params.id ? this.departments.get(Number(params.id)) : of(null),
        users: params.id ? this.employees.list() : of([]),
        roles: params.id ? this.roles.list() : of([]),
      }),
  });

  /** Only people the API would accept: active, of this department, with the MANAGER role. */
  protected readonly candidates = computed(() => {
    if (!this.data.hasValue()) {
      return [];
    }
    const { users, roles } = this.data.value();
    const managerRole = roles.find((role) => role.name === 'MANAGER')?.id;

    return users.filter(
      (u) =>
        u.departmentId === Number(this.id()) && u.status === 'ACTIVE' && u.roleId === managerRole,
    );
  });

  private readonly model = linkedSignal(() => {
    const department = this.data.hasValue() ? this.data.value().department : null;
    return { name: department?.name ?? '', managerId: String(department?.managerId ?? '') };
  });

  protected readonly departmentForm = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter a name.' });
      maxLength(path.name, 100, { message: 'Use at most 100 characters.' });
    },
    { submission: { action: () => this.save() } },
  );

  private async save(): Promise<ValidationError.WithOptionalFieldTree[] | undefined> {
    this.error.set(null);
    const { name, managerId } = this.model();
    const input = { name, managerId: managerId ? Number(managerId) : null };
    const id = this.id();

    try {
      await firstValueFrom(
        id ? this.departments.update(Number(id), input) : this.departments.create(input),
      );
    } catch (failure) {
      const error = toApiError(failure);
      this.error.set(error.message);
      return serverErrors(error, this.departmentForm, this.model());
    }

    await this.router.navigateByUrl('/departments');
    this.notifications.success(`Department ${name} was ${id ? 'updated' : 'created'}.`);
    return undefined;
  }
}
