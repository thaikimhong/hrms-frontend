import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { Page } from '../../shared/components/page';
import { LeaveStatusBadge } from '../leave-requests/components/leave-status';
import { LEAVE_BY_TYPE, RECENT_REQUESTS, STATS, TREND, UPCOMING_HOLIDAYS } from './dashboard.data';
import { LeaveTrendChart } from './leave-trend-chart';

/** Static for now: the figures are samples from dashboard.data.ts. */
@Component({
  selector: 'app-dashboard-page',
  imports: [LeaveStatusBadge, LeaveTrendChart, Page, RouterLink],
  template: `
    <app-page heading="Dashboard">
      <a actions class="btn btn-primary" routerLink="/leave-requests/new">
        <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Request leave
      </a>

      @if (auth.user(); as user) {
        <p class="mb-2">Welcome, {{ user.name }}.</p>
      }
      <p class="small text-body-secondary">
        <i class="bi bi-info-circle me-1" aria-hidden="true"></i>Sample data: the figures on this
        page are illustrative, not from your records.
      </p>

      <div class="row g-3 mb-3">
        @for (stat of stats(); track stat.label) {
          <div class="col-6 col-xl-3">
            <div class="small-box h-100 mb-0 d-flex flex-column" [class]="'text-bg-' + stat.tone">
              <div class="inner flex-grow-1">
                <p class="h3 mb-1">{{ stat.value }}</p>
                <p class="mb-0">{{ stat.label }}</p>
              </div>
              <i class="bi small-box-icon stat-icon" [class]="stat.icon" aria-hidden="true"></i>
              <a
                class="small-box-footer"
                [class]="stat.tone === 'warning' ? 'link-dark' : 'link-light'"
                [routerLink]="stat.link"
                [attr.aria-label]="'More about ' + stat.label.toLowerCase()"
              >
                More info <i class="bi bi-arrow-right" aria-hidden="true"></i>
              </a>
            </div>
          </div>
        }
      </div>

      <div class="row g-3">
        <div class="col-lg-7 col-xl-8 d-flex flex-column gap-3">
          <section class="card" aria-labelledby="trend-title">
            <div class="card-header">
              <h2 id="trend-title" class="card-title h5 mb-0">Leave days by month</h2>
            </div>
            <div class="card-body">
              <app-leave-trend-chart [points]="trend" />
            </div>
          </section>

          <section class="card" aria-labelledby="recent-title">
            <div class="card-header">
              <h2 id="recent-title" class="card-title h5 mb-0">Recent leave requests</h2>
            </div>
            <ul class="list-group list-group-flush">
              @for (request of recent(); track $index) {
                <li class="list-group-item d-flex align-items-center gap-3">
                  <span class="avatar rounded-circle text-bg-secondary" aria-hidden="true">
                    <i class="bi bi-person"></i>
                  </span>
                  <span class="flex-grow-1">
                    <span class="d-block fw-semibold">{{ request.person }}</span>
                    <span class="d-block small text-body-secondary">
                      {{ request.type }} · {{ request.dates }}
                    </span>
                  </span>
                  <app-leave-status [status]="request.status" />
                </li>
              }
            </ul>
          </section>
        </div>

        <div class="col-lg-5 col-xl-4 d-flex flex-column gap-3">
          <section class="card text-bg-primary" aria-labelledby="holidays-title">
            <div class="card-body">
              <h2 id="holidays-title" class="h5">Upcoming holidays</h2>
              <ul class="list-unstyled mb-0">
                @for (holiday of holidays; track holiday.name) {
                  <li class="d-flex align-items-center gap-3 mt-3">
                    <span class="date bg-white text-primary rounded text-center">
                      <span class="d-block fs-5 fw-bold">{{ holiday.day }}</span>
                      <span class="d-block small">{{ holiday.month }}</span>
                    </span>
                    <span>
                      <span class="d-block fw-semibold">{{ holiday.name }}</span>
                      <span class="d-block small">{{ holiday.length }}</span>
                    </span>
                  </li>
                }
              </ul>
            </div>
          </section>

          <section class="card" aria-labelledby="types-title">
            <div class="card-header">
              <h2 id="types-title" class="card-title h5 mb-0">Leave days by type</h2>
            </div>
            <ul class="list-unstyled card-body mb-0">
              @for (type of byType; track type.name) {
                <li class="mb-3">
                  <span class="d-flex justify-content-between small mb-1">
                    <span>{{ type.name }}</span>
                    <span class="fw-semibold">{{ type.days }}</span>
                  </span>
                  <span class="progress d-flex" aria-hidden="true">
                    <span
                      class="progress-bar"
                      [style.width.%]="(type.days / mostDays) * 100"
                    ></span>
                  </span>
                </li>
              }
            </ul>
          </section>
        </div>
      </div>
    </app-page>
  `,
  styles: `
    /* AdminLTE sizes this corner icon for an SVG; a font icon needs a font size. */
    .stat-icon {
      font-size: 3.5rem;
      line-height: 1;
    }
    .avatar {
      display: grid;
      place-items: center;
      flex: none;
      width: 2.25rem;
      height: 2.25rem;
    }
    .date {
      flex: none;
      width: 3.25rem;
      padding: 0.25rem;
      line-height: 1.2;
    }
    .progress {
      height: 0.5rem;
    }
  `,
})
export class DashboardPage {
  protected readonly auth = inject(AuthService);

  protected readonly trend = TREND;
  protected readonly holidays = UPCOMING_HOLIDAYS;
  protected readonly byType = LEAVE_BY_TYPE;
  protected readonly mostDays = Math.max(...LEAVE_BY_TYPE.map((type) => type.days));

  protected readonly stats = computed(() => STATS[this.auth.role() ?? 'EMPLOYEE']);

  /** An employee sees only their own requests, as on the Leave Requests page. */
  protected readonly recent = computed(() => {
    const user = this.auth.user();
    return user?.role === 'EMPLOYEE'
      ? RECENT_REQUESTS.map((request) => ({ ...request, person: user.name }))
      : RECENT_REQUESTS;
  });
}
