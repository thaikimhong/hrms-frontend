import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDelete } from '../../../shared/components/confirm-delete';
import { LoadState } from '../../../shared/components/load-state';
import { Page } from '../../../shared/components/page';
import { deletion } from '../../../shared/deletion';
import { DepartmentService } from '../../departments/services/department.service';
import { Position } from '../models/position.models';
import { PositionService } from '../services/position.service';

@Component({
  selector: 'app-position-detail-page',
  imports: [ConfirmDelete, LoadState, Page, RouterLink],
  template: `
    <app-page
      [heading]="position()?.name ?? 'Position'"
      [crumbs]="[{ label: 'Positions', link: '/positions' }, { label: 'Details' }]"
    >
      @if (auth.isAdmin() && position(); as item) {
        <div actions class="d-flex gap-2">
          <a class="btn btn-primary" routerLink="edit">Edit</a>
          <button type="button" class="btn btn-danger" (click)="remove.ask(item)">
            Delete
          </button>
        </div>
      }

      @if (remove.error(); as message) {
        <div class="alert alert-danger" role="alert">{{ message }}</div>
      }
      <app-load-state [resource]="data" />

      @if (position(); as item) {
        <div class="card">
          <dl class="card-body row mb-0">
            <dt class="col-sm-3">Name</dt>
            <dd class="col-sm-9 text-break">{{ item.name }}</dd>
            <dt class="col-sm-3">Department</dt>
            <dd class="col-sm-9">{{ departmentName() }}</dd>
            <dt class="col-sm-3">Description</dt>
            <dd class="col-sm-9 text-break">{{ item.description || '—' }}</dd>
          </dl>
        </div>
      }
    </app-page>

    <app-confirm-delete
      [name]="remove.pending()?.name"
      [busy]="remove.busy()"
      (confirmed)="remove.confirm()"
      (cancelled)="remove.cancel()"
    />
  `,
})
export class PositionDetailPage {
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly positions = inject(PositionService);
  private readonly departments = inject(DepartmentService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly data = rxResource({
    params: () => Number(this.id()),
    stream: ({ params }) =>
      forkJoin({ position: this.positions.get(params), departments: this.departments.list() }),
  });

  protected readonly position = computed(() =>
    this.data.hasValue() ? this.data.value().position : undefined,
  );

  protected readonly departmentName = computed(
    () =>
      this.data.value()?.departments.find((d) => d.id === this.position()?.departmentId)?.name ??
      '—',
  );

  protected readonly remove = deletion<Position>(
    (id) => this.positions.delete(id),
    async (position) => {
      await this.router.navigateByUrl('/positions');
      this.notifications.success(`Position ${position.name} was deleted.`);
    },
  );
}
