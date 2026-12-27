import { MenuNode } from '@adminlte/angular';

export const MENU: MenuNode[] = [
  { type: 'item', text: 'Dashboard', route: '/dashboard', icon: 'bi-speedometer2' },
  { type: 'item', text: 'Employees', route: '/employees', icon: 'bi-people' },
  { type: 'item', text: 'Departments', route: '/departments', icon: 'bi-building' },
  { type: 'item', text: 'Positions', route: '/positions', icon: 'bi-briefcase' },
  { type: 'item', text: 'Leave Requests', route: '/leave-requests', icon: 'bi-calendar-check' },
  { type: 'item', text: 'Leave Types', route: '/leave-types', icon: 'bi-tags' },
  { type: 'item', text: 'Holiday Groups', route: '/holiday-groups', icon: 'bi-collection' },
  { type: 'item', text: 'Holidays', route: '/holidays', icon: 'bi-calendar-event' },
];
