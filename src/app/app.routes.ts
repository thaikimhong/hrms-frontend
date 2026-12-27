import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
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
        title: 'Employees | HRMS',
        loadComponent: () =>
          import('./features/employees/employees-page').then((m) => m.EmployeesPage),
      },
      {
        path: 'departments',
        title: 'Departments | HRMS',
        loadComponent: () =>
          import('./features/departments/departments-page').then((m) => m.DepartmentsPage),
      },
      {
        path: 'positions',
        title: 'Positions | HRMS',
        loadComponent: () =>
          import('./features/positions/positions-page').then((m) => m.PositionsPage),
      },
      {
        path: 'leave-requests',
        title: 'Leave Requests | HRMS',
        loadComponent: () =>
          import('./features/leave-requests/leave-requests-page').then((m) => m.LeaveRequestsPage),
      },
      {
        path: 'leave-types',
        title: 'Leave Types | HRMS',
        loadComponent: () =>
          import('./features/leave-types/leave-types-page').then((m) => m.LeaveTypesPage),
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
