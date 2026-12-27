import { MenuNode } from '@adminlte/angular';
import { EMPLOYEE_DIRECTORY_ROLES, Role } from '../../core/auth/auth.models';

type Entry = MenuNode & { roles?: readonly Role[] };

const ENTRIES: Entry[] = [
  { type: 'item', text: 'Dashboard', route: '/dashboard', icon: 'bi-speedometer2' },
  {
    type: 'item',
    text: 'Employees',
    route: '/employees',
    icon: 'bi-people',
    roles: EMPLOYEE_DIRECTORY_ROLES,
  },
  { type: 'item', text: 'Departments', route: '/departments', icon: 'bi-building' },
  { type: 'item', text: 'Positions', route: '/positions', icon: 'bi-briefcase' },
  { type: 'item', text: 'Leave Requests', route: '/leave-requests', icon: 'bi-calendar-check' },
  { type: 'item', text: 'Leave Types', route: '/leave-types', icon: 'bi-tags' },
  { type: 'item', text: 'Holiday Groups', route: '/holiday-groups', icon: 'bi-collection' },
  { type: 'item', text: 'Holidays', route: '/holidays', icon: 'bi-calendar-event' },
];

/** The sidebar entries a role may see. */
export function menuFor(role: Role | null): MenuNode[] {
  return ENTRIES.filter((entry) => !entry.roles || (role && entry.roles.includes(role)));
}
