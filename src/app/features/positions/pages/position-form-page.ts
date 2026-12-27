import { Component, inject, input, linkedSignal, signal } from '@angular/core';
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
import { DepartmentService } from '../../departments/services/department.service';
import { PositionService } from '../services/position.service';

@Component({
  selector: 'app-position-form-page',
  imports: [FormField, FormRoot, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="id() ? 'Edit position' : 'New position'"
      [crumbs]="[{ label: 'Positions', link: '/positions' }, { label: id() ? 'Edit' : 'New' }]"
    >
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <form class="card" [formRoot]="positionForm">
          <div class="card-body">
            @if (error(); as message) {
              <div class="alert alert-danger" role="alert">{{ message }}</div>
            }

            @let nameError = errorOf(positionForm.name);
            <div class="mb-3">
              <label class="form-label" for="name">Name</label>
              <input
                id="name"
                class="form-control"
                [formField]="positionForm.name"
                [class.is-invalid]="nameError"
                [attr.aria-describedby]="nameError ? 'name-error' : null"
              />
              @if (nameError) {
                <div id="name-error" class="invalid-feedback">{{ nameError }}</div>
              }
            </div>

            @let departmentError = errorOf(positionForm.departmentId);
            <div class="mb-3">
              <label class="form-label" for="departmentId">Department</label>
              <select
                id="departmentId"
                class="form-select"
                [formField]="positionForm.departmentId"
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

            @let descriptionError = errorOf(positionForm.description);
            <div>
              <label class="form-label" for="description">Description (optional)</label>
              <textarea
                id="description"
                class="form-control"
                rows="3"
                [formField]="positionForm.description"
                [class.is-invalid]="descriptionError"
                [attr.aria-describedby]="descriptionError ? 'description-error' : null"
              ></textarea>
              @if (descriptionError) {
                <div id="description-error" class="invalid-feedback">{{ descriptionError }}</div>
              }
            </div>
          </div>
          <div class="card-footer d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="positionForm().submitting()">
              {{ positionForm().submitting() ? 'Saving…' : 'Save' }}
            </button>
            <a class="btn btn-secondary" routerLink="/positions">Cancel</a>
          </div>
        </form>
      }
    </app-page>
  `,
})
export class PositionFormPage {
  /** Absent when creating. */
  readonly id = input<string>();

  private readonly positions = inject(PositionService);
  private readonly departments = inject(DepartmentService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly errorOf = errorOf;
  protected readonly error = signal<string | null>(null);

  protected readonly data = rxResource({
    params: () => ({ id: this.id() }),
    stream: ({ params }) =>
      forkJoin({
        position: params.id ? this.positions.get(Number(params.id)) : of(null),
        departments: this.departments.list(),
      }),
  });

  private readonly model = linkedSignal(() => {
    const position = this.data.hasValue() ? this.data.value().position : null;
    return {
      name: position?.name ?? '',
      departmentId: String(position?.departmentId ?? ''),
      description: position?.description ?? '',
    };
  });

  protected readonly positionForm = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter a name.' });
      maxLength(path.name, 100, { message: 'Use at most 100 characters.' });
      required(path.departmentId, { message: 'Choose a department.' });
      maxLength(path.description, 500, { message: 'Use at most 500 characters.' });
    },
    { submission: { action: () => this.save() } },
  );

  private async save(): Promise<ValidationError.WithOptionalFieldTree[] | undefined> {
    this.error.set(null);
    const { name, departmentId, description } = this.model();
    const input = { name, departmentId: Number(departmentId), description: description || null };
    const id = this.id();

    try {
      await firstValueFrom(
        id ? this.positions.update(Number(id), input) : this.positions.create(input),
      );
    } catch (failure) {
      const error = toApiError(failure);
      this.error.set(error.message);
      return serverErrors(error, this.positionForm, this.model());
    }

    await this.router.navigateByUrl('/positions');
    this.notifications.success(`Position ${name} was ${id ? 'updated' : 'created'}.`);
    return undefined;
  }
}
