import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { EmployeeService } from '../../employees/services/employee.service';
import { LeaveTypeService } from '../../leave-types/services/leave-type.service';
import { LeaveStatusBadge } from '../components/leave-status';
import { leaveDecision } from '../leave-decision';
import {
  allowedActions,
  LeaveAction,
  LeaveRequest,
  personName,
} from '../models/leave-request.models';
import { LeaveRequestService } from '../services/leave-request.service';

@Component({
  selector: 'app-leave-request-list-page',
  imports: [ConfirmDialog, LeaveStatusBadge, LoadState, Page, RouterLink],
  template: `
    <app-page heading="Leave Requests" [crumbs]="[{ label: 'Leave Requests' }]">
      <a actions class="btn btn-primary" routerLink="new">
        <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Request leave
      </a>

      @if (decision.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (data.hasValue()) {
        <div class="card">
          @if (rows().length) {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <caption class="visually-hidden">
                  Leave requests, pending first
                </caption>
                <thead>
                  <tr>
                    @if (seesPeople()) {
                      <th scope="col">Employee</th>
                    }
                    <th scope="col" class="d-none d-md-table-cell">Type</th>
                    <th scope="col">Dates</th>
                    <th scope="col" class="d-none d-lg-table-cell">Working days</th>
                    <th scope="col" class="d-none d-sm-table-cell">Status</th>
                    <th scope="col" class="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of rows(); track row.request.id) {
                    <tr>
                      @if (seesPeople()) {
                        <td class="text-break">{{ row.person }}</td>
                      }
                      <td class="d-none d-md-table-cell">{{ row.type }}</td>
                      <td>
                        <span class="d-block d-lg-inline text-nowrap">{{
                          row.request.startDate
                        }}</span>
                        <span class="d-block d-lg-inline text-nowrap">
                          to {{ row.request.endDate }}</span
                        >
                        <app-leave-status class="d-block d-sm-none" [status]="row.request.status" />
                      </td>
                      <td class="d-none d-lg-table-cell">{{ row.request.totalDays }}</td>
                      <td class="d-none d-sm-table-cell">
                        <app-leave-status [status]="row.request.status" />
                      </td>
                      <td class="text-end">
                        <div class="d-flex flex-wrap justify-content-end gap-1">
                          <a
                            class="btn btn-sm btn-outline-secondary"
                            [routerLink]="[row.request.id]"
                            [attr.aria-label]="'View ' + row.label"
                          >
                            <i class="bi bi-eye" aria-hidden="true"></i>
                          </a>
                          @for (action of row.actions; track action) {
                            <button
                              type="button"
                              class="btn btn-sm"
                              [class]="buttons[action].style"
                              [attr.aria-label]="buttons[action].label + ' ' + row.label"
                              [title]="buttons[action].label"
                              [disabled]="data.isLoading()"
                              (click)="decision.ask(row.request, action, row.summary)"
                            >
                              <i class="bi" [class]="buttons[action].icon" aria-hidden="true"></i>
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <p class="card-body text-body-secondary mb-0">There are no leave requests yet.</p>
          }
        </div>
      }
    </app-page>

    <app-confirm-dialog
      [open]="decision.pending() !== null"
      [heading]="decision.text().heading"
      [message]="decision.pending()?.summary ?? ''"
      [confirmLabel]="decision.text().confirmLabel"
      [busyLabel]="decision.text().busyLabel"
      [confirmClass]="decision.text().confirmClass"
      dismissLabel="Go back"
      [busy]="decision.busy()"
      (confirmed)="decision.confirm()"
      (cancelled)="decision.dismiss()"
    />
  `,
})
export class LeaveRequestListPage {
  protected readonly auth = inject(AuthService);
  private readonly requests = inject(LeaveRequestService);
  private readonly leaveTypes = inject(LeaveTypeService);
  private readonly employees = inject(EmployeeService);

  /** An EMPLOYEE sees only their own requests, and may not read other users. */
  protected readonly seesPeople = computed(() => this.auth.role() !== 'EMPLOYEE');

  protected readonly buttons: Record<LeaveAction, { label: string; icon: string; style: string }> =
    {
      approve: { label: 'Approve', icon: 'bi-check-lg', style: 'btn-outline-success' },
      reject: { label: 'Reject', icon: 'bi-x-lg', style: 'btn-outline-danger' },
      cancel: { label: 'Cancel', icon: 'bi-slash-circle', style: 'btn-outline-danger' },
    };

  protected readonly data = rxResource({
    stream: () =>
      forkJoin({
        requests: this.requests.list(),
        types: this.leaveTypes.list(),
        users: this.seesPeople() ? this.employees.list() : of([]),
      }),
  });

  protected readonly decision = leaveDecision(() => this.data.reload());

  protected readonly rows = computed(() => {
    if (!this.data.hasValue()) {
      return [];
    }
    const { requests, types, users } = this.data.value();
    const me = this.auth.user();
    const pendingFirst = (r: LeaveRequest) => (r.status === 'PENDING' ? 0 : 1);

    return [...requests]
      .sort((a, b) => pendingFirst(a) - pendingFirst(b) || b.id - a.id)
      .map((request) => {
        const person = personName(request.userId, users, me);
        const type = types.find((t) => t.id === request.leaveTypeId)?.name ?? '—';
        return {
          request,
          person,
          type,
          actions: allowedActions(request, me),
          label: `leave of ${person} from ${request.startDate}`,
          summary: `${person}: ${type}, ${request.startDate} to ${request.endDate}, working days: ${request.totalDays}.`,
        };
      });
  });
}
