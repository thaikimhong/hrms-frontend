import { testUser } from '../../../../testing/users';
import { allowedActions, LeaveRequest, personName } from './leave-request.models';

const request: LeaveRequest = {
  id: 1,
  userId: 99,
  leaveTypeId: 1,
  startDate: '2027-05-07',
  endDate: '2027-05-10',
  totalDays: 2,
  reason: 'Family trip',
  status: 'PENDING',
  approveBy: null,
  approveAt: null,
};

describe('allowedActions', () => {
  it.each(['ADMIN', 'MANAGER'] as const)('lets a %s decide another person’s request', (role) => {
    expect(allowedActions(request, testUser(role))).toEqual(['approve', 'reject']);
  });

  it.each(['ADMIN', 'MANAGER', 'EMPLOYEE'] as const)('lets a %s only cancel their own', (role) => {
    const me = testUser(role);

    expect(allowedActions({ ...request, userId: me.id }, me)).toEqual(['cancel']);
  });

  it('offers an EMPLOYEE nothing on another person’s request', () => {
    expect(allowedActions(request, testUser('EMPLOYEE'))).toEqual([]);
  });

  it.each(['APPROVED', 'REJECTED', 'CANCELLED'] as const)('treats %s as final', (status) => {
    expect(allowedActions({ ...request, status }, testUser('ADMIN'))).toEqual([]);
  });
});

describe('personName', () => {
  it('falls back to the id of a person who cannot be read', () => {
    expect(personName(99, [], testUser('EMPLOYEE'))).toBe('User #99');
  });
});
