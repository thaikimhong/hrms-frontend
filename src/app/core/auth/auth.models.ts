export type Role = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';

/** The user as returned by POST /auth/login and GET /auth/me. */
export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  roleId: number;
  departmentId: number;
  positionId: number;
  hireDate: string;
  status: 'ACTIVE' | 'PROBATION' | 'TERMINATED';
  role: Role;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Session {
  token: string;
  tokenType: 'Bearer';
  expiresAt: string;
  user: CurrentUser;
}

/** Who may create, change and delete records. */
export const ADMIN_ONLY: readonly Role[] = ['ADMIN'];

/** Who may open the employee screens: GET /users answers 403 to an EMPLOYEE. */
export const EMPLOYEE_DIRECTORY_ROLES: readonly Role[] = ['ADMIN', 'MANAGER'];
