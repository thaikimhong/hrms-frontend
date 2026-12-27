import { CurrentUser, Role } from '../app/core/auth/auth.models';

/** A user for unit tests only. */
export function testUser(role: Role): CurrentUser {
  return {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    phone: null,
    roleId: 1,
    departmentId: 1,
    positionId: 1,
    hireDate: '2026-01-01',
    status: 'ACTIVE',
    role,
  };
}
