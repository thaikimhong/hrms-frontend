export const EMPLOYMENT_STATUSES = ['ACTIVE', 'PROBATION', 'TERMINATED'] as const;
export type EmploymentStatus = (typeof EMPLOYMENT_STATUSES)[number];

/** A user as the API returns it. It never includes the password or its hash. */
export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  roleId: number;
  departmentId: number;
  positionId: number;
  status: EmploymentStatus;
  /** Left out when a MANAGER reads their department's members. */
  hireDate?: string;
}

export interface EmployeeInput {
  name: string;
  email: string;
  phone: string | null;
  roleId: number;
  departmentId: number;
  positionId: number;
  hireDate: string;
  status: EmploymentStatus;
  /** Required when creating. Left out of an update to keep the current one. */
  password?: string;
}

export const STATUS_BADGES: Record<EmploymentStatus, string> = {
  ACTIVE: 'text-bg-success',
  PROBATION: 'text-bg-warning',
  TERMINATED: 'text-bg-secondary',
};

export interface RoleRecord {
  id: number;
  name: string;
  description: string | null;
}
