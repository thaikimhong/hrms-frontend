import { Routes } from '@angular/router';
import { EMPLOYEE_DIRECTORY_ROLES } from './core/auth/auth.models';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./layouts/auth-layout/auth-layout').then((m) => m.AuthLayout),
    children: [
      {
        path: '',
        title: 'Sign in | HRMS',
        loadComponent: () => import('./features/auth/login-page').then((m) => m.LoginPage),
      },
    ],
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard | HRMS',
        loadComponent: () =>
          import('./features/dashboard/dashboard-page').then((m) => m.DashboardPage),
      },
      {
        path: 'profile',
        title: 'My profile | HRMS',
        loadComponent: () => import('./features/profile/profile-page').then((m) => m.ProfilePage),
      },
      {
        path: 'employees',
        canActivate: [roleGuard],
        data: { roles: EMPLOYEE_DIRECTORY_ROLES },
        loadChildren: () => import('./features/employees/employees.routes'),
      },
      {
        path: 'departments',
        loadChildren: () => import('./features/departments/departments.routes'),
      },
      {
        path: 'positions',
        loadChildren: () => import('./features/positions/positions.routes'),
      },
      {
        path: 'leave-requests',
        loadChildren: () => import('./features/leave-requests/leave-requests.routes'),
      },
      {
        path: 'leave-types',
        loadChildren: () => import('./features/leave-types/leave-types.routes'),
      },
      {
        path: 'holiday-groups',
        loadChildren: () => import('./features/holiday-groups/holiday-groups.routes'),
      },
      {
        path: 'holidays',
        loadChildren: () => import('./features/holidays/holidays.routes'),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
