import { Routes } from '@angular/router';

export default [
  {
    path: '',
    title: 'Leave Requests | HRMS',
    loadComponent: () =>
      import('./pages/leave-request-list-page').then((m) => m.LeaveRequestListPage),
  },
  {
    path: 'new',
    title: 'Request leave | HRMS',
    loadComponent: () =>
      import('./pages/leave-request-form-page').then((m) => m.LeaveRequestFormPage),
  },
  {
    path: ':id',
    title: 'Leave request | HRMS',
    loadComponent: () =>
      import('./pages/leave-request-detail-page').then((m) => m.LeaveRequestDetailPage),
  },
] satisfies Routes;
