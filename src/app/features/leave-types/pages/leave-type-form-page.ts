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
import { firstValueFrom, of } from 'rxjs';
import { toApiError } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { errorOf, serverErrors } from '../../../shared/form-errors';
import { LeaveTypeService } from '../services/leave-type.service';

@Component({
  selector: 'app-leave-type-form-page',
  imports: [FormField, FormRoot, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="id() ? 'Edit leave type' : 'New leave type'"
      [crumbs]="[{ label: 'Leave Types', link: '/leave-types' }, { label: id() ? 'Edit' : 'New' }]"
    >
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <form class="card" [formRoot]="typeForm">
          <div class="card-body">
            @if (error(); as message) {
              <div class="alert alert-danger" role="alert">{{ message }}</div>
            }

            @let nameError = errorOf(typeForm.name);
            <div class="mb-3">
              <label class="form-label" for="name">Name</label>
              <input
                id="name"
                class="form-control"
                [formField]="typeForm.name"
                [class.is-invalid]="nameError"
                [attr.aria-describedby]="nameError ? 'name-error' : null"
              />
              @if (nameError) {
                <div id="name-error" class="invalid-feedback">{{ nameError }}</div>
              }
            </div>

            @let descriptionError = errorOf(typeForm.description);
            <div class="mb-3">
              <label class="form-label" for="description">Description (optional)</label>
              <textarea
                id="description"
                rows="3"
                class="form-control"
                [formField]="typeForm.description"
                [class.is-invalid]="descriptionError"
                [attr.aria-describedby]="descriptionError ? 'description-error' : null"
              ></textarea>
              @if (descriptionError) {
                <div id="description-error" class="invalid-feedback">{{ descriptionError }}</div>
              }
            </div>

            <div class="form-check">
              <input
                id="isPaid"
                type="checkbox"
                class="form-check-input"
                [formField]="typeForm.isPaid"
              />
              <label class="form-check-label" for="isPaid">Paid leave</label>
            </div>
            <div class="form-check">
              <input
                id="requiresApproval"
                type="checkbox"
                class="form-check-input"
                [formField]="typeForm.requiresApproval"
                aria-describedby="approval-help"
              />
              <label class="form-check-label" for="requiresApproval">Requires approval</label>
              <div id="approval-help" class="form-text">
                For information only: every request still waits for a decision.
              </div>
            </div>
          </div>
          <div class="card-footer d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="typeForm().submitting()">
              {{ typeForm().submitting() ? 'Saving…' : 'Save' }}
            </button>
            <a class="btn btn-secondary" routerLink="/leave-types">Cancel</a>
          </div>
        </form>
      }
    </app-page>
  `,
})
export class LeaveTypeFormPage {
  /** Absent when creating. */
  readonly id = input<string>();

  private readonly leaveTypes = inject(LeaveTypeService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly errorOf = errorOf;
  protected readonly error = signal<string | null>(null);

  protected readonly data = rxResource({
    params: () => ({ id: this.id() }),
    stream: ({ params }) => (params.id ? this.leaveTypes.get(Number(params.id)) : of(null)),
  });

  private readonly model = linkedSignal(() => {
    const type = this.data.hasValue() ? this.data.value() : null;
    return {
      name: type?.name ?? '',
      description: type?.description ?? '',
      isPaid: type?.isPaid ?? true,
      requiresApproval: type?.requiresApproval ?? true,
    };
  });

  protected readonly typeForm = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter a name.' });
      maxLength(path.name, 100, { message: 'Use at most 100 characters.' });
      maxLength(path.description, 500, { message: 'Use at most 500 characters.' });
    },
    { submission: { action: () => this.save() } },
  );

  private async save(): Promise<ValidationError.WithOptionalFieldTree[] | undefined> {
    this.error.set(null);
    const value = this.model();
    const input = { ...value, description: value.description || null };
    const id = this.id();

    try {
      await firstValueFrom(
        id ? this.leaveTypes.update(Number(id), input) : this.leaveTypes.create(input),
      );
    } catch (failure) {
      const error = toApiError(failure);
      this.error.set(error.message);
      return serverErrors(error, this.typeForm, value);
    }

    await this.router.navigateByUrl('/leave-types');
    this.notifications.success(`Leave type ${value.name} was ${id ? 'updated' : 'created'}.`);
    return undefined;
  }
}
