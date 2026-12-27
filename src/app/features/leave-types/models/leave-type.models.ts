/** isPaid and requiresApproval are recorded only: the API does not act on them. */
export interface LeaveTypeInput {
  name: string;
  description: string | null;
  isPaid: boolean;
  requiresApproval: boolean;
}

export interface LeaveType extends LeaveTypeInput {
  id: number;
  createdAt: string;
  updatedAt: string;
}
