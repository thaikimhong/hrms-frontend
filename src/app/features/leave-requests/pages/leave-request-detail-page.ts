import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin, of, switchMap } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { DepartmentService } from '../../departments/services/department.service';
import { EmployeeService } from '../../employees/services/employee.service';
import { LeaveTypeService } from '../../leave-types/services/leave-type.service';
import { LeaveStatusBadge } from '../components/leave-status';
import { leaveDecision } from '../leave-decision';
import { allowedActions, personName } from '../models/leave-request.models';
import { LeaveRequestService } from '../services/leave-request.service';

@Component({
  selector: 'app-leave-request-detail-page',
  imports: [ConfirmDialog, DatePipe, LeaveStatusBadge, LoadState, Page],
  template: `
    <app-page
      heading="Leave request"
      [crumbs]="[{ label: 'Leave Requests', link: '/leave-requests' }, { label: 'Details' }]"
    >
      <div actions class="d-flex gap-2">
        @if (view(); as item) {
          @for (action of item.actions; track action) {
            <button
              type="button"
              class="btn"
              [class]="action === 'approve' ? 'btn-success' : 'btn-danger'"
              [disabled]="data.isLoading()"
              (click)="decision.ask(item.request, action, item.summary)"
            >
              {{
                action === 'approve' ? 'Approve' : action === 'reject' ? 'Reject' : 'Cancel request'
              }}
            </button>
          }
        }
      </div>

      @if (decision.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (view(); as item) {
        <div class="card">
          <dl class="card-body row mb-0">
            <dt class="col-sm-3">Status</dt>
            <dd class="col-sm-9"><app-leave-status [status]="item.request.status" /></dd>
            <dt class="col-sm-3">Employee</dt>
            <dd class="col-sm-9 text-break">
              {{ item.person }}
              @if (item.email) {
                <span class="text-body-secondary">({{ item.email }})</span>
              }
            </dd>
            @if (item.department) {
              <dt class="col-sm-3">Department</dt>
              <dd class="col-sm-9">{{ item.department }}</dd>
            }
            <dt class="col-sm-3">Leave type</dt>
            <dd class="col-sm-9">{{ item.type }}</dd>
            <dt class="col-sm-3">From</dt>
            <dd class="col-sm-9">{{ item.request.startDate }}</dd>
            <dt class="col-sm-3">To</dt>
            <dd class="col-sm-9">{{ item.request.endDate }}</dd>
            <dt class="col-sm-3">Working days</dt>
            <dd class="col-sm-9">{{ item.request.totalDays }}</dd>
            <dt class="col-sm-3">Reason</dt>
            <dd class="col-sm-9 text-break">{{ item.request.reason }}</dd>
            @if (item.decidedBy) {
              <dt class="col-sm-3">Decided by</dt>
              <dd class="col-sm-9">
                {{ item.decidedBy }}, {{ item.request.approveAt | date: 'yyyy-MM-dd HH:mm' }}
              </dd>
            }
          </dl>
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
export class LeaveRequestDetailPage {
  readonly id = input.required<string>();

  private readonly auth = inject(AuthService);
  private readonly requests = inject(LeaveRequestService);
  private readonly leaveTypes = inject(LeaveTypeService);
  private readonly employees = inject(EmployeeService);
  private readonly departments = inject(DepartmentService);

  protected readonly data = rxResource({
    params: () => Number(this.id()),
    stream: ({ params }) =>
      this.requests.get(params).pipe(
        // The requester is read only after the API has allowed the request itself.
        switchMap((request) =>
          forkJoin({
            request: of(request),
            types: this.leaveTypes.list(),
            users: this.auth.role() === 'EMPLOYEE' ? of([]) : this.employees.list(),
            departments: this.departments.list(),
          }),
        ),
      ),
  });

  protected readonly decision = leaveDecision(() => this.data.reload());

  protected readonly view = computed(() => {
    if (!this.data.hasValue()) {
      return null;
    }
    const { request, types, users, departments } = this.data.value();
    const me = this.auth.user();
    const requester = request.userId === me?.id ? me : users.find((u) => u.id === request.userId);
    const person = personName(request.userId, users, me);
    const type = types.find((t) => t.id === request.leaveTypeId)?.name ?? '—';

    return {
      request,
      person,
      type,
      email: requester?.email,
      department: departments.find((d) => d.id === requester?.departmentId)?.name,
      decidedBy: request.approveBy === null ? null : personName(request.approveBy, users, me),
      actions: allowedActions(request, me),
      summary: `${person}: ${type}, ${request.startDate} to ${request.endDate}, working days: ${request.totalDays}.`,
    };
  });
}
