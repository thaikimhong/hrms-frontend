import { Routes } from '@angular/router';
import { ADMIN_ONLY } from '../../core/auth/auth.models';
import { roleGuard } from '../../core/guards/role.guard';

const form = () => import('./pages/position-form-page').then((m) => m.PositionFormPage);

export default [
  {
    path: '',
    title: 'Positions | HRMS',
    loadComponent: () => import('./pages/position-list-page').then((m) => m.PositionListPage),
  },
  {
    path: 'new',
    title: 'New position | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
  {
    path: ':id',
    title: 'Department | HRMS',
    loadComponent: () => import('./pages/position-detail-page').then((m) => m.PositionDetailPage),
  },
  {
    path: ':id/edit',
    title: 'Edit position | HRMS',
    canActivate: [roleGuard],
    data: { roles: ADMIN_ONLY },
    loadComponent: form,
  },
] satisfies Routes;
