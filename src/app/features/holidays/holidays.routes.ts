import { Routes } from '@angular/router';
import { ADMIN_ONLY } from '../../core/auth/auth.models';
import { roleGuard } from '../../core/guards/role.guard';

const form = () => import('./pages/holiday-form-page').then((m) => m.HolidayFormPage);

export default [
  {
    path: '',
    title: 'Holidays | HRMS',
    loadComponent: () => import('./pages/holiday-list-page').then((m) => m.HolidayListPage),
  },
  {
    path: 'new',
    title: 'New holiday | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
  {
    path: ':id',
    title: 'Holiday | HRMS',
    loadComponent: () => import('./pages/holiday-detail-page').then((m) => m.HolidayDetailPage),
  },
  {
    path: ':id/edit',
    title: 'Edit holiday | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
] satisfies Routes;
