import { Component } from '@angular/core';
import { Page } from '../../shared/components/page';

@Component({
  selector: 'app-dashboard-page',
  imports: [Page],
  template: `
    <app-page heading="Dashboard">
      <p class="text-body-secondary">This page has not been built yet.</p>
    </app-page>
  `,
})
export class DashboardPage {}
