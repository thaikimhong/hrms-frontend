import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface Crumb {
  label: string;
  link?: string;
}

/**
 * Title, breadcrumb and body of a page, in AdminLTE's content markup. Used instead
 * of <lte-app-content>, whose title is an <h3>: every page needs one <h1>.
 * Elements marked `actions` are placed next to the title.
 */
@Component({
  selector: 'app-page',
  imports: [RouterLink],
  template: `
    <div class="app-content-header">
      <div class="container-fluid">
        @if (crumbs().length) {
          <nav aria-label="Breadcrumb">
            <ol class="breadcrumb mb-2">
              <li class="breadcrumb-item"><a routerLink="/dashboard">Dashboard</a></li>
              @for (crumb of crumbs(); track $index) {
                <li class="breadcrumb-item" [attr.aria-current]="$last ? 'page' : null">
                  @if (crumb.link) {
                    <a [routerLink]="crumb.link">{{ crumb.label }}</a>
                  } @else {
                    {{ crumb.label }}
                  }
                </li>
              }
            </ol>
          </nav>
        }
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <h1 class="h3 mb-0 text-break">{{ heading() }}</h1>
          <div class="d-flex gap-2"><ng-content select="[actions]" /></div>
        </div>
      </div>
    </div>
    <div class="app-content">
      <div class="container-fluid">
        <ng-content />
      </div>
    </div>
  `,
})
export class Page {
  readonly heading = input.required<string>();
  readonly crumbs = input<Crumb[]>([]);
}
