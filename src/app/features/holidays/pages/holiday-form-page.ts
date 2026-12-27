import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  required,
  validate,
  ValidationError,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom, forkJoin, of } from 'rxjs';
import { toApiError } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { errorOf, serverErrors } from '../../../shared/form-errors';
import { HolidayGroupService } from '../../holiday-groups/services/holiday-group.service';
import { HolidayService } from '../services/holiday.service';

@Component({
  selector: 'app-holiday-form-page',
  imports: [FormField, FormRoot, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="id() ? 'Edit holiday' : 'New holiday'"
      [crumbs]="[{ label: 'Holidays', link: '/holidays' }, { label: id() ? 'Edit' : 'New' }]"
    >
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        @if (!data.value().groups.length) {
          <div class="alert alert-info">
            A holiday belongs to a holiday group.
            <a class="alert-link" routerLink="/holiday-groups/new">Create a holiday group</a> first.
          </div>
        }

        <form class="card" [formRoot]="holidayForm">
          <div class="card-body row g-3">
            @if (error(); as message) {
              <div class="col-12">
                <div class="alert alert-danger mb-0" role="alert">{{ message }}</div>
              </div>
            }

            @let groupError = errorOf(holidayForm.holidayGroupId);
            <div class="col-md-6">
              <label class="form-label" for="holidayGroupId">Holiday group</label>
              <select
                id="holidayGroupId"
                class="form-select"
                [formField]="holidayForm.holidayGroupId"
                [class.is-invalid]="groupError"
                [attr.aria-describedby]="groupError ? 'group-error' : null"
              >
                <option value="">Choose a group</option>
                @for (group of data.value().groups; track group.id) {
                  <option [value]="'' + group.id">{{ group.name }} ({{ group.year }})</option>
                }
              </select>
              @if (groupError) {
                <div id="group-error" class="invalid-feedback">{{ groupError }}</div>
              }
            </div>

            @let nameError = errorOf(holidayForm.name);
            <div class="col-md-6">
              <label class="form-label" for="name">Name</label>
              <input
                id="name"
                class="form-control"
                [formField]="holidayForm.name"
                [class.is-invalid]="nameError"
                [attr.aria-describedby]="nameError ? 'name-error' : null"
              />
              @if (nameError) {
                <div id="name-error" class="invalid-feedback">{{ nameError }}</div>
              }
            </div>

            @let fromError = errorOf(holidayForm.fromDate);
            <div class="col-md-6">
              <label class="form-label" for="fromDate">From</label>
              <input
                id="fromDate"
                type="date"
                class="form-control"
                [formField]="holidayForm.fromDate"
                [class.is-invalid]="fromError"
                [attr.aria-describedby]="fromError ? 'from-error' : 'dates-help'"
              />
              @if (fromError) {
                <div id="from-error" class="invalid-feedback">{{ fromError }}</div>
              }
            </div>

            @let toError = errorOf(holidayForm.toDate);
            <div class="col-md-6">
              <label class="form-label" for="toDate">To</label>
              <input
                id="toDate"
                type="date"
                class="form-control"
                [formField]="holidayForm.toDate"
                [class.is-invalid]="toError"
                [attr.aria-describedby]="toError ? 'to-error' : 'dates-help'"
              />
              @if (toError) {
                <div id="to-error" class="invalid-feedback">{{ toError }}</div>
              }
            </div>
            <div id="dates-help" class="col-12 form-text mt-1">
              Both days are included; for one day, use the same date twice.
              @if (year()) {
                The holiday must start in {{ year() }}.
              }
              Leave requests already submitted keep their working-day count.
            </div>

            @let descriptionError = errorOf(holidayForm.description);
            <div class="col-12">
              <label class="form-label" for="description">Description (optional)</label>
              <textarea
                id="description"
                rows="3"
                class="form-control"
                [formField]="holidayForm.description"
                [class.is-invalid]="descriptionError"
                [attr.aria-describedby]="descriptionError ? 'description-error' : null"
              ></textarea>
              @if (descriptionError) {
                <div id="description-error" class="invalid-feedback">{{ descriptionError }}</div>
              }
            </div>
          </div>
          <div class="card-footer d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="holidayForm().submitting()">
              {{ holidayForm().submitting() ? 'Saving…' : 'Save' }}
            </button>
            <a class="btn btn-secondary" routerLink="/holidays">Cancel</a>
          </div>
        </form>
      }
    </app-page>
  `,
})
export class HolidayFormPage {
  /** Absent when creating. */
  readonly id = input<string>();

  private readonly holidays = inject(HolidayService);
  private readonly groups = inject(HolidayGroupService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly errorOf = errorOf;
  protected readonly error = signal<string | null>(null);

  protected readonly data = rxResource({
    params: () => ({ id: this.id() }),
    stream: ({ params }) =>
      forkJoin({
        holiday: params.id ? this.holidays.get(Number(params.id)) : of(null),
        groups: this.groups.list(),
      }),
  });

  private readonly model = linkedSignal(() => {
    const holiday = this.data.hasValue() ? this.data.value().holiday : null;
    return {
      holidayGroupId: String(holiday?.holidayGroupId ?? ''),
      name: holiday?.name ?? '',
      fromDate: holiday?.fromDate ?? '',
      toDate: holiday?.toDate ?? '',
      description: holiday?.description ?? '',
    };
  });

  protected readonly holidayForm = form(
    this.model,
    (path) => {
      required(path.holidayGroupId, { message: 'Choose a holiday group.' });
      required(path.name, { message: 'Enter a name.' });
      maxLength(path.name, 100, { message: 'Use at most 100 characters.' });
      required(path.fromDate, { message: 'Enter the first day.' });
      required(path.toDate, { message: 'Enter the last day.' });
      validate(path.toDate, ({ value, valueOf }) =>
        value() && value() < valueOf(path.fromDate)
          ? { kind: 'range', message: 'The last day is before the first.' }
          : undefined,
      );
      maxLength(path.description, 500, { message: 'Use at most 500 characters.' });
    },
    { submission: { action: () => this.save() } },
  );

  /** The chosen group's year, for the hint under the dates. */
  protected readonly year = computed(() => {
    const id = Number(this.model().holidayGroupId);
    return this.data.hasValue() ? this.data.value().groups.find((g) => g.id === id)?.year : null;
  });

  private async save(): Promise<ValidationError.WithOptionalFieldTree[] | undefined> {
    this.error.set(null);
    const value = this.model();
    const input = {
      ...value,
      holidayGroupId: Number(value.holidayGroupId),
      description: value.description || null,
    };
    const id = this.id();

    try {
      await firstValueFrom(
        id ? this.holidays.update(Number(id), input) : this.holidays.create(input),
      );
    } catch (failure) {
      const error = toApiError(failure);
      this.error.set(error.message);
      return serverErrors(error, this.holidayForm, value);
    }

    await this.router.navigateByUrl('/holidays');
    this.notifications.success(`Holiday ${value.name} was ${id ? 'updated' : 'created'}.`);
    return undefined;
  }
}
