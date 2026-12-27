import { Role } from '../../core/auth/auth.models';
import { LeaveStatus } from '../leave-requests/models/leave-request.models';

/**
 * Sample figures for the static dashboard. Nothing here comes from the API; the
 * page says so. Replace this file's exports with real counts when there is data.
 */
export interface Stat {
  value: number;
  label: string;
  icon: string;
  link: string;
  tone: 'primary' | 'success' | 'warning' | 'danger';
}

const PENDING = { icon: 'bi-hourglass-split', link: '/leave-requests', tone: 'warning' } as const;
const HOLIDAYS = {
  value: 3,
  label: 'Upcoming holidays',
  icon: 'bi-calendar-event',
  link: '/holidays',
  tone: 'danger',
} as const;

const ORGANIZATION: Stat[] = [
  { value: 24, label: 'Employees', icon: 'bi-people', link: '/employees', tone: 'primary' },
  { value: 5, label: 'Departments', icon: 'bi-building', link: '/departments', tone: 'success' },
  { ...PENDING, value: 4, label: 'Pending requests' },
  HOLIDAYS,
];

export const STATS: Record<Role, Stat[]> = {
  ADMIN: ORGANIZATION,
  MANAGER: ORGANIZATION,
  EMPLOYEE: [
    {
      value: 7,
      label: 'Leave days taken',
      icon: 'bi-calendar-check',
      link: '/leave-requests',
      tone: 'primary',
    },
    { value: 3, label: 'Leave types', icon: 'bi-tags', link: '/leave-types', tone: 'success' },
    { ...PENDING, value: 1, label: 'My pending requests' },
    HOLIDAYS,
  ],
};

export const TREND = [
  { month: 'Jan', requested: 12, approved: 9 },
  { month: 'Feb', requested: 18, approved: 15 },
  { month: 'Mar', requested: 15, approved: 11 },
  { month: 'Apr', requested: 27, approved: 22 },
  { month: 'May', requested: 20, approved: 18 },
  { month: 'Jun', requested: 24, approved: 17 },
];

export const UPCOMING_HOLIDAYS = [
  { day: '01', month: 'Jan', name: "New Year's Day", length: '1 day' },
  { day: '14', month: 'Apr', name: 'Spring break', length: '3 days' },
  { day: '01', month: 'May', name: 'Labour Day', length: '1 day' },
];

export const LEAVE_BY_TYPE = [
  { name: 'Annual leave', days: 42 },
  { name: 'Sick leave', days: 18 },
  { name: 'Unpaid leave', days: 6 },
];

export const RECENT_REQUESTS: {
  person: string;
  type: string;
  dates: string;
  status: LeaveStatus;
}[] = [
  {
    person: 'Sample Employee A',
    type: 'Annual leave',
    dates: 'Jun 21 – Jun 23',
    status: 'PENDING',
  },
  { person: 'Sample Employee B', type: 'Sick leave', dates: 'Jun 14', status: 'APPROVED' },
  {
    person: 'Sample Employee C',
    type: 'Unpaid leave',
    dates: 'Jun 09 – Jun 10',
    status: 'REJECTED',
  },
  {
    person: 'Sample Employee D',
    type: 'Annual leave',
    dates: 'Jun 02 – Jun 04',
    status: 'APPROVED',
  },
];
