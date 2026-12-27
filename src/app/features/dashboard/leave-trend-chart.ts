import { Component, computed, input, signal } from '@angular/core';

export interface TrendPoint {
  month: string;
  requested: number;
  approved: number;
}

/**
 * Two areas over time, drawn with SVG so that no chart library is needed. The SVG
 * stretches to the card; all text is HTML, so it stays readable on small screens.
 */
@Component({
  selector: 'app-leave-trend-chart',
  template: `
    <ul class="list-inline small mb-2">
      <li class="list-inline-item me-3"><span class="key requested"></span>Requested days</li>
      <li class="list-inline-item"><span class="key approved"></span>Approved days</li>
    </ul>

    <div class="d-flex gap-2" aria-hidden="true">
      <div class="y-axis small text-body-secondary">
        @for (tick of ticks(); track tick) {
          <span [style.bottom.%]="percent(tick)">{{ tick }}</span>
        }
      </div>
      <div class="flex-grow-1">
        <div class="plot">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            @for (tick of ticks(); track tick) {
              <line
                class="grid"
                x1="0"
                x2="100"
                [attr.y1]="100 - percent(tick)"
                [attr.y2]="100 - percent(tick)"
              />
            }
            @for (series of paths(); track series.name) {
              <path class="area" [class]="series.name" [attr.d]="series.area" />
              <path class="line" [class]="series.name" [attr.d]="series.line" />
            }
          </svg>
          @for (point of points(); track point.month; let i = $index) {
            <div
              class="column"
              [style.left.%]="x(i)"
              (mouseenter)="active.set(i)"
              (mouseleave)="active.set(null)"
            >
              @if (active() === i) {
                <span class="crosshair"></span>
                <span class="tip card shadow-sm small" [class.before]="x(i) > 50">
                  <strong>{{ point.month }}</strong>
                  <span>Requested: {{ point.requested }}</span>
                  <span>Approved: {{ point.approved }}</span>
                </span>
              }
              <span class="dot requested" [style.bottom.%]="percent(point.requested)"></span>
              <span class="dot approved" [style.bottom.%]="percent(point.approved)"></span>
            </div>
          }
        </div>
        <div class="x-axis small text-body-secondary">
          @for (point of points(); track point.month; let i = $index) {
            <span [style.left.%]="x(i)">{{ point.month }}</span>
          }
        </div>
      </div>
    </div>

    <details class="mt-3 small">
      <summary>Show as a table</summary>
      <table class="table table-sm mt-2 mb-0">
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Requested days</th>
            <th scope="col">Approved days</th>
          </tr>
        </thead>
        <tbody>
          @for (point of points(); track point.month) {
            <tr>
              <th scope="row">{{ point.month }}</th>
              <td>{{ point.requested }}</td>
              <td>{{ point.approved }}</td>
            </tr>
          }
        </tbody>
      </table>
    </details>
  `,
  styles: `
    :host {
      display: block;
      --requested: #2a78d6;
      --approved: #1baf7a;
    }
    :host-context([data-bs-theme='dark']) {
      --requested: #3987e5;
      --approved: #199e70;
    }
    .requested {
      --series: var(--requested);
    }
    .approved {
      --series: var(--approved);
    }
    .key {
      display: inline-block;
      width: 0.75rem;
      height: 0.75rem;
      margin-right: 0.35rem;
      border-radius: 2px;
    }
    .key.requested {
      background: var(--requested);
    }
    .key.approved {
      background: var(--approved);
    }
    .y-axis {
      position: relative;
      width: 1.5rem;
      height: 14rem;
      margin-top: 0.5rem;
    }
    .y-axis span {
      position: absolute;
      right: 0;
      transform: translateY(50%);
    }
    .plot {
      position: relative;
      height: 14rem;
      margin: 0.5rem 0.75rem 0;
    }
    svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    .grid {
      stroke: var(--bs-border-color);
      vector-effect: non-scaling-stroke;
    }
    .area {
      fill: var(--series);
      opacity: 0.15;
    }
    .line {
      fill: none;
      stroke: var(--series);
      stroke-width: 2px;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
    }
    .column {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 16%;
      transform: translateX(-50%);
    }
    .dot {
      position: absolute;
      left: 50%;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--series);
      box-shadow: 0 0 0 2px var(--bs-body-bg);
      transform: translate(-50%, 50%);
    }
    .crosshair {
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      border-left: 1px solid var(--bs-secondary-color);
    }
    .tip {
      position: absolute;
      /* Beside the crosshair, so it never covers the points being read. */
      left: calc(50% + 10px);
      top: 0;
      z-index: 1;
      padding: 0.35rem 0.6rem;
      white-space: nowrap;
      pointer-events: none;
    }
    .tip.before {
      right: calc(50% + 10px);
      left: auto;
    }
    .x-axis {
      position: relative;
      height: 1.5rem;
      margin: 0.35rem 0.75rem 0;
    }
    .x-axis span {
      position: absolute;
      transform: translateX(-50%);
    }
  `,
})
export class LeaveTrendChart {
  readonly points = input.required<TrendPoint[]>();
  protected readonly active = signal<number | null>(null);

  /** The axis ends on the next multiple of ten above the largest value. */
  private readonly max = computed(
    () =>
      Math.ceil(Math.max(1, ...this.points().flatMap((p) => [p.requested, p.approved])) / 10) * 10,
  );

  protected readonly ticks = computed(() =>
    Array.from({ length: this.max() / 10 + 1 }, (_, i) => i * 10),
  );

  protected readonly paths = computed(() =>
    (['requested', 'approved'] as const).map((name) => {
      const line = this.points()
        .map((p, i) => `${i ? 'L' : 'M'}${this.x(i)},${100 - this.percent(p[name])}`)
        .join(' ');
      return { name, line, area: `${line} L100,100 L0,100 Z` };
    }),
  );

  protected x(index: number): number {
    return (index / Math.max(1, this.points().length - 1)) * 100;
  }

  protected percent(value: number): number {
    return (value / this.max()) * 100;
  }
}
