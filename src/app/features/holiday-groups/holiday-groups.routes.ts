import { Routes } from '@angular/router';
import { ADMIN_ONLY } from '../../core/auth/auth.models';
import { roleGuard } from '../../core/guards/role.guard';

const form = () => import('./pages/holiday-group-form-page').then((m) => m.HolidayGroupFormPage);

export default [
  {
    path: '',
    title: 'Holiday Groups | HRMS',
    loadComponent: () =>
      import('./pages/holiday-group-list-page').then((m) => m.HolidayGroupListPage),
  },
  {
    path: 'new',
    title: 'New holiday group | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
  {
    path: ':id',
    title: 'Holiday group | HRMS',
    loadComponent: () =>
      import('./pages/holiday-group-detail-page').then((m) => m.HolidayGroupDetailPage),
  },
  {
    path: ':id/edit',
    title: 'Edit holiday group | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
] satisfies Routes;
