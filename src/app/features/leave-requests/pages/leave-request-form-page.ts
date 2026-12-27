import { Component, inject, signal } from '@angular/core';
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
import { firstValueFrom } from 'rxjs';
import { toApiError } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { errorOf, serverErrors } from '../../../shared/form-errors';
import { LeaveTypeService } from '../../leave-types/services/leave-type.service';
import { LeaveRequestService } from '../services/leave-request.service';

@Component({
  selector: 'app-leave-request-form-page',
  imports: [FormField, FormRoot, LoadState, Page, RouterLink],
  template: `
    <app-page
      heading="Request leave"
      [crumbs]="[{ label: 'Leave Requests', link: '/leave-requests' }, { label: 'New' }]"
    >
      <app-load-state [resource]="types" />

      @if (types.hasValue()) {
        @if (!types.value().length) {
          <div class="alert alert-info">
            There are no leave types yet. Ask an administrator to create one.
          </div>
        }

        <form class="card" [formRoot]="requestForm">
          <div class="card-body row g-3">
            @if (error(); as message) {
              <div class="col-12">
                <div class="alert alert-danger mb-0" role="alert">{{ message }}</div>
              </div>
            }

            @let typeError = errorOf(requestForm.leaveTypeId);
            <div class="col-12">
              <label class="form-label" for="leaveTypeId">Leave type</label>
              <select
                id="leaveTypeId"
                class="form-select"
                [formField]="requestForm.leaveTypeId"
                [class.is-invalid]="typeError"
                [attr.aria-describedby]="typeError ? 'type-error' : null"
              >
                <option value="">Choose a leave type</option>
                @for (type of types.value(); track type.id) {
                  <option [value]="'' + type.id">{{ type.name }}</option>
                }
              </select>
              @if (typeError) {
                <div id="type-error" class="invalid-feedback">{{ typeError }}</div>
              }
            </div>

            @let startError = errorOf(requestForm.startDate);
            <div class="col-md-6">
              <label class="form-label" for="startDate">From</label>
              <input
                id="startDate"
                type="date"
                class="form-control"
                [formField]="requestForm.startDate"
                [class.is-invalid]="startError"
                [attr.aria-describedby]="startError ? 'start-error' : 'days-help'"
              />
              @if (startError) {
                <div id="start-error" class="invalid-feedback">{{ startError }}</div>
              }
            </div>

            @let endError = errorOf(requestForm.endDate);
            <div class="col-md-6">
              <label class="form-label" for="endDate">To</label>
              <input
                id="endDate"
                type="date"
                class="form-control"
                [formField]="requestForm.endDate"
                [class.is-invalid]="endError"
                [attr.aria-describedby]="endError ? 'end-error' : 'days-help'"
              />
              @if (endError) {
                <div id="end-error" class="invalid-feedback">{{ endError }}</div>
              }
            </div>
            <div id="days-help" class="col-12 form-text mt-1">
              Both days are included. Weekends and public holidays are not counted.
            </div>

            @let reasonError = errorOf(requestForm.reason);
            <div class="col-12">
              <label class="form-label" for="reason">Reason</label>
              <textarea
                id="reason"
                rows="3"
                class="form-control"
                [formField]="requestForm.reason"
                [class.is-invalid]="reasonError"
                [attr.aria-describedby]="reasonError ? 'reason-error' : null"
              ></textarea>
              @if (reasonError) {
                <div id="reason-error" class="invalid-feedback">{{ reasonError }}</div>
              }
            </div>
          </div>
          <div class="card-footer d-flex gap-2">
            <button type="submit" class="btn btn-primary" [disabled]="requestForm().submitting()">
              {{ requestForm().submitting() ? 'Submitting…' : 'Submit request' }}
            </button>
            <a class="btn btn-secondary" routerLink="/leave-requests">Cancel</a>
          </div>
        </form>
      }
    </app-page>
  `,
})
export class LeaveRequestFormPage {
  private readonly requests = inject(LeaveRequestService);
  private readonly leaveTypes = inject(LeaveTypeService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly errorOf = errorOf;
  protected readonly error = signal<string | null>(null);
  protected readonly types = rxResource({ stream: () => this.leaveTypes.list() });

  private readonly model = signal({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });

  protected readonly requestForm = form(
    this.model,
    (path) => {
      required(path.leaveTypeId, { message: 'Choose a leave type.' });
      required(path.startDate, { message: 'Enter the first day.' });
      required(path.endDate, { message: 'Enter the last day.' });
      validate(path.endDate, ({ value, valueOf }) =>
        value() && value() < valueOf(path.startDate)
          ? { kind: 'range', message: 'The last day is before the first.' }
          : undefined,
      );
      required(path.reason, { message: 'Enter a reason.' });
      maxLength(path.reason, 500, { message: 'Use at most 500 characters.' });
    },
    { submission: { action: () => this.save() } },
  );

  private async save(): Promise<ValidationError.WithOptionalFieldTree[] | undefined> {
    this.error.set(null);
    const value = this.model();

    let days: number;
    try {
      const created = await firstValueFrom(
        this.requests.create({ ...value, leaveTypeId: Number(value.leaveTypeId) }),
      );
      days = created.totalDays;
    } catch (failure) {
      const error = toApiError(failure);
      // "userId" has no field on this form, so its message goes with the general one.
      this.error.set([error.message, error.fields['userId']].filter(Boolean).join(' '));
      return serverErrors(error, this.requestForm, value);
    }

    await this.router.navigateByUrl('/leave-requests');
    this.notifications.success(`Leave request submitted. Working days: ${days}.`);
    return undefined;
  }
}
