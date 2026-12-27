import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { LoadState } from '../../shared/components/load-state';
import { Page } from '../../shared/components/page';
import { DepartmentService } from '../departments/services/department.service';
import { PositionService } from '../positions/services/position.service';

/** The signed-in user's own record, read only. Every role may see it. */
@Component({
  selector: 'app-profile-page',
  imports: [LoadState, Page],
  template: `
    <app-page heading="My profile" [crumbs]="[{ label: 'My profile' }]">
      <app-load-state [resource]="data" />

      @if (auth.user(); as user) {
        <div class="card">
          <dl class="card-body row mb-0">
            <dt class="col-sm-3">Name</dt>
            <dd class="col-sm-9 text-break">{{ user.name }}</dd>
            <dt class="col-sm-3">Email</dt>
            <dd class="col-sm-9 text-break">{{ user.email }}</dd>
            <dt class="col-sm-3">Phone</dt>
            <dd class="col-sm-9">{{ user.phone || '—' }}</dd>
            <dt class="col-sm-3">Role</dt>
            <dd class="col-sm-9">{{ user.role }}</dd>
            <dt class="col-sm-3">Department</dt>
            <dd class="col-sm-9">{{ departmentName() }}</dd>
            <dt class="col-sm-3">Position</dt>
            <dd class="col-sm-9">{{ positionName() }}</dd>
            <dt class="col-sm-3">Status</dt>
            <dd class="col-sm-9">{{ user.status }}</dd>
            <dt class="col-sm-3">Hire date</dt>
            <dd class="col-sm-9">{{ user.hireDate }}</dd>
          </dl>
        </div>
      }
    </app-page>
  `,
})
export class ProfilePage {
  protected readonly auth = inject(AuthService);
  private readonly departments = inject(DepartmentService);
  private readonly positions = inject(PositionService);

  protected readonly data = rxResource({
    stream: () =>
      forkJoin({ departments: this.departments.list(), positions: this.positions.list() }),
  });

  protected readonly departmentName = computed(
    () =>
      (this.data.hasValue() &&
        this.data.value().departments.find((d) => d.id === this.auth.user()?.departmentId)?.name) ||
      '—',
  );

  protected readonly positionName = computed(
    () =>
      (this.data.hasValue() &&
        this.data.value().positions.find((p) => p.id === this.auth.user()?.positionId)?.name) ||
      '—',
  );
}
