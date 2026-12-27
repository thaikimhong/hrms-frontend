import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  pattern,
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
import { HolidayGroupService } from '../services/holiday-group.service';

@Component({
  selector: 'app-holiday-group-form-page',
  imports: [FormField, FormRoot, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="id() ? 'Edit holiday group' : 'New holiday group'"
      [crumbs]="[
        { label: 'Holiday Groups', link: '/holiday-groups' },
        { label: id() ? 'Edit' : 'New' },
      ]"
    >
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <form class="card" [formRoot]="groupForm">
          <div class="card-body">
            @if (error(); as message) {
              <div class="alert alert-danger" role="alert">{{ message }}</div>
            }

            @let nameError = errorOf(groupForm.name);
            <div class="mb-3">
              <label class="form-label" for="name">Name</label>
              <input
                id="name"
                class="form-control"
                [formField]="groupForm.name"
                [class.is-invalid]="nameError"
                [attr.aria-describedby]="nameError ? 'name-error' : null"
              />
              @if (nameError) {
                <div id="name-error" class="invalid-feedback">{{ nameError }}</div>
              }
            </div>

            @let yearError = errorOf(groupForm.year);
            <div class="mb-3">
              <label class="form-label" for="year">Year</label>
              <input
                id="year"
                class="form-control"
                inputmode="numeric"
                [formField]="groupForm.year"
                [class.is-invalid]="yearError"
                [attr.aria-describedby]="yearError ? 'year-error' : null"
              />
              @if (yearError) {
                <div id="year-error" class="invalid-feedback">{{ yearError }}</div>
              }
            </div>

            @let descriptionError = errorOf(groupForm.description);
            <div class="mb-3">
              <label class="form-label" for="description">Description (optional)</label>
              <textarea
                id="description"
                rows="3"
                class="form-control"
                [formField]="groupForm.description"
                [class.is-invalid]="descriptionError"
                [attr.aria-describedby]="descriptionError ? 'description-error' : null"
              ></textarea>
              @if (descriptionError) {
                <div id="description-error" class="invalid-feedback">{{ descriptionError }}</div>
              }
            </div>
          </div>
          <div class="card-footer d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="groupForm().submitting()">
              {{ groupForm().submitting() ? 'Saving…' : 'Save' }}
            </button>
            <a class="btn btn-secondary" routerLink="/holiday-groups">Cancel</a>
          </div>
        </form>
      }
    </app-page>
  `,
})
export class HolidayGroupFormPage {
  /** Absent when creating. */
  readonly id = input<string>();

  private readonly groups = inject(HolidayGroupService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly errorOf = errorOf;
  protected readonly error = signal<string | null>(null);

  protected readonly data = rxResource({
    params: () => ({ id: this.id() }),
    stream: ({ params }) => (params.id ? this.groups.get(Number(params.id)) : of(null)),
  });

  private readonly model = linkedSignal(() => {
    const group = this.data.hasValue() ? this.data.value() : null;
    return {
      name: group?.name ?? '',
      year: String(group?.year ?? ''),
      description: group?.description ?? '',
    };
  });

  protected readonly groupForm = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter a name.' });
      maxLength(path.name, 100, { message: 'Use at most 100 characters.' });
      required(path.year, { message: 'Enter a year.' });
      pattern(path.year, /^[1-9]\d{3}$/, { message: 'Use a four-digit year.' });
      maxLength(path.description, 500, { message: 'Use at most 500 characters.' });
    },
    { submission: { action: () => this.save() } },
  );

  private async save(): Promise<ValidationError.WithOptionalFieldTree[] | undefined> {
    this.error.set(null);
    const value = this.model();
    const input = {
      name: value.name,
      year: Number(value.year),
      description: value.description || null,
    };
    const id = this.id();

    try {
      await firstValueFrom(id ? this.groups.update(Number(id), input) : this.groups.create(input));
    } catch (failure) {
      const error = toApiError(failure);
      this.error.set(error.message);
      return serverErrors(error, this.groupForm, value);
    }

    await this.router.navigateByUrl('/holiday-groups');
    this.notifications.success(`Holiday group ${value.name} was ${id ? 'updated' : 'created'}.`);
    return undefined;
  }
}
