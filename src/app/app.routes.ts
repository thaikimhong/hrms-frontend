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
        title: 'Holiday Groups | HRMS',
        loadComponent: () =>
          import('./features/holidays/holiday-groups-page').then((m) => m.HolidayGroupsPage),
      },
      {
        path: 'holidays',
        title: 'Holidays | HRMS',
        loadComponent: () =>
          import('./features/holidays/holidays-page').then((m) => m.HolidaysPage),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
