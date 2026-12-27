import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  maxLength,
  minLength,
  required,
  ValidationError,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom, forkJoin, of } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { toApiError } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { errorOf, serverErrors } from '../../../shared/form-errors';
import { DepartmentService } from '../../departments/services/department.service';
import { PositionService } from '../../positions/services/position.service';
import { EmployeeInput, EMPLOYMENT_STATUSES, EmploymentStatus } from '../models/employee.models';
import { EmployeeService } from '../services/employee.service';
import { RoleService } from '../services/role.service';

@Component({
  selector: 'app-employee-form-page',
  imports: [FormField, FormRoot, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="id() ? 'Edit employee' : 'New employee'"
      [crumbs]="[{ label: 'Employees', link: '/employees' }, { label: id() ? 'Edit' : 'New' }]"
    >
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <form class="card" [formRoot]="employeeForm">
          <div class="card-body row g-3">
            @if (error(); as message) {
              <div class="col-12">
                <div class="alert alert-danger mb-0" role="alert">{{ message }}</div>
              </div>
            }

            @let nameError = errorOf(employeeForm.name);
            <div class="col-md-6">
              <label class="form-label" for="name">Full name</label>
              <input
                id="name"
                class="form-control"
                autocomplete="off"
                [formField]="employeeForm.name"
                [class.is-invalid]="nameError"
                [attr.aria-describedby]="nameError ? 'name-error' : null"
              />
              @if (nameError) {
                <div id="name-error" class="invalid-feedback">{{ nameError }}</div>
              }
            </div>

            @let emailError = errorOf(employeeForm.email);
            <div class="col-md-6">
              <label class="form-label" for="email">Email</label>
              <input
                id="email"
                type="email"
                class="form-control"
                autocomplete="off"
                [formField]="employeeForm.email"
                [class.is-invalid]="emailError"
                [attr.aria-describedby]="emailError ? 'email-error' : null"
              />
              @if (emailError) {
                <div id="email-error" class="invalid-feedback">{{ emailError }}</div>
              }
            </div>

            @let phoneError = errorOf(employeeForm.phone);
            <div class="col-md-6">
              <label class="form-label" for="phone">Phone (optional)</label>
              <input
                id="phone"
                type="tel"
                class="form-control"
                autocomplete="off"
                [formField]="employeeForm.phone"
                [class.is-invalid]="phoneError"
                [attr.aria-describedby]="phoneError ? 'phone-error' : null"
              />
              @if (phoneError) {
                <div id="phone-error" class="invalid-feedback">{{ phoneError }}</div>
              }
            </div>

            @let passwordError = errorOf(employeeForm.password);
            <div class="col-md-6">
              <label class="form-label" for="password">
                {{ id() ? 'New password (optional)' : 'Password' }}
              </label>
              <input
                id="password"
                type="password"
                class="form-control"
                autocomplete="new-password"
                [formField]="employeeForm.password"
                [class.is-invalid]="passwordError"
                [attr.aria-describedby]="passwordError ? 'password-error' : 'password-help'"
              />
              @if (passwordError) {
                <div id="password-error" class="invalid-feedback">{{ passwordError }}</div>
              }
              <div id="password-help" class="form-text">
                At least 8 characters with a letter and a number.
                @if (id()) {
                  Leave empty to keep the current one.
                }
              </div>
            </div>

            @let roleError = errorOf(employeeForm.roleId);
            <div class="col-md-4">
              <label class="form-label" for="roleId">Role</label>
              <select
                id="roleId"
                class="form-select"
                [formField]="employeeForm.roleId"
                [class.is-invalid]="roleError"
                [attr.aria-describedby]="roleError ? 'role-error' : isSelf() ? 'role-help' : null"
              >
                <option value="">Choose a role</option>
                @for (role of data.value().roles; track role.id) {
                  <option [value]="'' + role.id">{{ role.name }}</option>
                }
              </select>
              @if (roleError) {
                <div id="role-error" class="invalid-feedback">{{ roleError }}</div>
              }
              @if (isSelf()) {
                <div id="role-help" class="form-text">You cannot change your own role.</div>
              }
            </div>

            @let departmentError = errorOf(employeeForm.departmentId);
            <div class="col-md-4">
              <label class="form-label" for="departmentId">Department</label>
              <select
                id="departmentId"
                class="form-select"
                [formField]="employeeForm.departmentId"
                (change)="clearPosition()"
                [class.is-invalid]="departmentError"
                [attr.aria-describedby]="departmentError ? 'department-error' : null"
              >
                <option value="">Choose a department</option>
                @for (department of data.value().departments; track department.id) {
                  <option [value]="'' + department.id">{{ department.name }}</option>
                }
              </select>
              @if (departmentError) {
                <div id="department-error" class="invalid-feedback">{{ departmentError }}</div>
              }
            </div>

            @let positionError = errorOf(employeeForm.positionId);
            <div class="col-md-4">
              <label class="form-label" for="positionId">Position</label>
              <select
                id="positionId"
                class="form-select"
                [formField]="employeeForm.positionId"
                [class.is-invalid]="positionError"
                [attr.aria-describedby]="positionError ? 'position-error' : null"
              >
                <option value="">Choose a position</option>
                @for (position of positionChoices(); track position.id) {
                  <option [value]="'' + position.id">{{ position.name }}</option>
                }
              </select>
              @if (positionError) {
                <div id="position-error" class="invalid-feedback">{{ positionError }}</div>
              }
            </div>

            @let hireDateError = errorOf(employeeForm.hireDate);
            <div class="col-md-4">
              <label class="form-label" for="hireDate">Hire date</label>
              <input
                id="hireDate"
                type="date"
                class="form-control"
                [formField]="employeeForm.hireDate"
                [class.is-invalid]="hireDateError"
                [attr.aria-describedby]="hireDateError ? 'hire-date-error' : null"
              />
              @if (hireDateError) {
                <div id="hire-date-error" class="invalid-feedback">{{ hireDateError }}</div>
              }
            </div>

            @let statusError = errorOf(employeeForm.status);
            <div class="col-md-4">
              <label class="form-label" for="status">Employment status</label>
              <select
                id="status"
                class="form-select"
                [formField]="employeeForm.status"
                [class.is-invalid]="statusError"
              >
                @for (status of statuses; track status) {
                  <option [value]="status">{{ status }}</option>
                }
              </select>
              @if (statusError) {
                <div class="invalid-feedback">{{ statusError }}</div>
              }
            </div>
          </div>
          <div class="card-footer d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="employeeForm().submitting()">
              {{ employeeForm().submitting() ? 'Saving…' : 'Save' }}
            </button>
            <a class="btn btn-secondary" routerLink="/employees">Cancel</a>
          </div>
        </form>
      }
    </app-page>
  `,
})
export class EmployeeFormPage {
  /** Absent when creating. */
  readonly id = input<string>();

  protected readonly auth = inject(AuthService);
  private readonly employees = inject(EmployeeService);
  private readonly departments = inject(DepartmentService);
  private readonly positions = inject(PositionService);
  private readonly roles = inject(RoleService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly errorOf = errorOf;
  protected readonly statuses = EMPLOYMENT_STATUSES;
  protected readonly error = signal<string | null>(null);

  protected readonly isSelf = computed(() => Number(this.id()) === this.auth.user()?.id);

  protected readonly data = rxResource({
    params: () => ({ id: this.id() }),
    stream: ({ params }) =>
      forkJoin({
        employee: params.id ? this.employees.get(Number(params.id)) : of(null),
        departments: this.departments.list(),
        positions: this.positions.list(),
        roles: this.roles.list(),
      }),
  });

  private readonly model = linkedSignal(() => {
    const employee = this.data.hasValue() ? this.data.value().employee : null;
    return {
      name: employee?.name ?? '',
      email: employee?.email ?? '',
      phone: employee?.phone ?? '',
      password: '',
      roleId: String(employee?.roleId ?? ''),
      departmentId: String(employee?.departmentId ?? ''),
      positionId: String(employee?.positionId ?? ''),
      hireDate: employee?.hireDate ?? '',
      status: (employee?.status ?? 'ACTIVE') as string,
    };
  });

  protected readonly employeeForm = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter a name.' });
      maxLength(path.name, 100, { message: 'Use at most 100 characters.' });
      required(path.email, { message: 'Enter an email.' });
      email(path.email, { message: 'Enter a valid email address.' });
      maxLength(path.phone, 30, { message: 'Use at most 30 characters.' });
      required(path.password, { message: 'Enter a password.', when: () => !this.id() });
      minLength(path.password, 8, { message: 'Use at least 8 characters.' });
      disabled(path.roleId, { when: () => this.isSelf() });
      required(path.roleId, { message: 'Choose a role.' });
      required(path.departmentId, { message: 'Choose a department.' });
      required(path.positionId, { message: 'Choose a position.' });
      required(path.hireDate, { message: 'Enter the hire date.' });
    },
    { submission: { action: () => this.save() } },
  );

  /** Only the chosen department's positions: the API refuses any other. */
  protected readonly positionChoices = computed(() => {
    const departmentId = Number(this.model().departmentId);
    return this.data.hasValue()
      ? this.data.value().positions.filter((p) => p.departmentId === departmentId)
      : [];
  });

  protected clearPosition(): void {
    this.model.update((value) => ({ ...value, positionId: '' }));
  }

  private async save(): Promise<ValidationError.WithOptionalFieldTree[] | undefined> {
    this.error.set(null);
    const value = this.model();
    const id = this.id();
    const self = this.isSelf();
    const input: EmployeeInput = {
      name: value.name,
      email: value.email,
      phone: value.phone || null,
      // Never taken from the form for yourself, even if the disabled field was edited.
      roleId: self ? this.auth.user()!.roleId : Number(value.roleId),
      departmentId: Number(value.departmentId),
      positionId: Number(value.positionId),
      hireDate: value.hireDate,
      status: value.status as EmploymentStatus,
      ...(value.password && { password: value.password }),
    };

    try {
      await firstValueFrom(
        id ? this.employees.update(Number(id), input) : this.employees.create(input),
      );
    } catch (failure) {
      const error = toApiError(failure);
      this.error.set(error.message);
      return serverErrors(error, this.employeeForm, value);
    }

    // The API ends your sessions when your password changes or you are terminated.
    if (self && (input.password || input.status === 'TERMINATED')) {
      this.auth.clearSession();
      await this.router.navigateByUrl('/login');
      return undefined;
    }

    if (self) {
      await firstValueFrom(this.auth.refreshUser());
    }

    await this.router.navigateByUrl('/employees');
    this.notifications.success(`Employee ${input.name} was ${id ? 'updated' : 'created'}.`);
    return undefined;
  }
}
