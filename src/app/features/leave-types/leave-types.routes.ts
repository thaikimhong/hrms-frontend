import { Routes } from '@angular/router';
import { ADMIN_ONLY } from '../../core/auth/auth.models';
import { roleGuard } from '../../core/guards/role.guard';

const form = () => import('./pages/leave-type-form-page').then((m) => m.LeaveTypeFormPage);

export default [
  {
    path: '',
    title: 'Leave Types | HRMS',
    loadComponent: () => import('./pages/leave-type-list-page').then((m) => m.LeaveTypeListPage),
  },
  {
    path: 'new',
    title: 'New leave type | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
  {
    path: ':id',
    title: 'Leave type | HRMS',
    loadComponent: () =>
      import('./pages/leave-type-detail-page').then((m) => m.LeaveTypeDetailPage),
  },
  {
    path: ':id/edit',
    title: 'Edit leave type | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
] satisfies Routes;
