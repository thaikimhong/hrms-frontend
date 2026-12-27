import { Routes } from '@angular/router';
import { ADMIN_ONLY } from '../../core/auth/auth.models';
import { roleGuard } from '../../core/guards/role.guard';

const form = () => import('./pages/employee-form-page').then((m) => m.EmployeeFormPage);

export default [
  {
    path: '',
    title: 'Employees | HRMS',
    loadComponent: () => import('./pages/employee-list-page').then((m) => m.EmployeeListPage),
  },
  {
    path: 'new',
    title: 'New employee | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
  {
    path: ':id',
    title: 'Employee | HRMS',
    loadComponent: () => import('./pages/employee-detail-page').then((m) => m.EmployeeDetailPage),
  },
  {
    path: ':id/edit',
    title: 'Edit employee | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
] satisfies Routes;
