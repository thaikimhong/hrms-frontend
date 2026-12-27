import { CurrentUser } from '../../../core/auth/auth.models';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface LeaveRequestInput {
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveRequest extends LeaveRequestInput {
  id: number;
  userId: number;
  /** Working days, counted by the server. */
  totalDays: number;
  status: LeaveStatus;
  /** Who decided, for a rejection too. */
  approveBy: number | null;
  approveAt: string | null;
}

export type LeaveAction = 'approve' | 'reject' | 'cancel';

/**
 * Which buttons to offer. The API has the final word: it only lists a MANAGER the
 * requests of their own department, and checks every action again.
 */
export function allowedActions(request: LeaveRequest, me: CurrentUser | null): LeaveAction[] {
  if (!me || request.status !== 'PENDING') {
    return [];
  }
  if (request.userId === me.id) {
    return ['cancel'];
  }
  return me.role === 'EMPLOYEE' ? [] : ['approve', 'reject'];
}

/** A name for a user id. Not everyone may read every user. */
export function personName(
  id: number,
  people: readonly { id: number; name: string }[],
  me: CurrentUser | null,
): string {
  return id === me?.id ? me.name : (people.find((p) => p.id === id)?.name ?? `User #${id}`);
}
