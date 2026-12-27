import { Routes } from '@angular/router';
import { ADMIN_ONLY } from '../../core/auth/auth.models';
import { roleGuard } from '../../core/guards/role.guard';

const form = () => import('./pages/department-form-page').then((m) => m.DepartmentFormPage);

export default [
  {
    path: '',
    title: 'Departments | HRMS',
    loadComponent: () => import('./pages/department-list-page').then((m) => m.DepartmentListPage),
  },
  {
    path: 'new',
    title: 'New department | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
  {
    path: ':id',
    title: 'Department | HRMS',
    loadComponent: () =>
      import('./pages/department-detail-page').then((m) => m.DepartmentDetailPage),
  },
  {
    path: ':id/edit',
    title: 'Edit department | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
] satisfies Routes;
