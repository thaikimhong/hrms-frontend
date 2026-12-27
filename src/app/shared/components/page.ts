import { Component, input } from '@angular/core';

/**
 * Title and body of a page, in AdminLTE's content markup. Used instead of
 * <lte-app-content>, whose title is an <h3>: every page needs one <h1>.
 */
@Component({
  selector: 'app-page',
  template: `
    <div class="app-content-header">
      <div class="container-fluid">
        <h1 class="h3 mb-0">{{ heading() }}</h1>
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
}
