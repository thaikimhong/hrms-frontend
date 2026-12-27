import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { LeaveAction, LeaveRequest, LeaveRequestInput } from '../models/leave-request.models';

/** Not a ResourceService: a leave request cannot be edited or deleted. */
@Service()
export class LeaveRequestService {
  private readonly api = inject(ApiService);
  private readonly path = '/leave-requests';

  list(): Observable<LeaveRequest[]> {
    return this.api.get<LeaveRequest[]>(this.path);
  }

  get(id: number): Observable<LeaveRequest> {
    return this.api.get<LeaveRequest>(`${this.path}/${id}`);
  }

  /** The requester is always the signed-in user. */
  create(input: LeaveRequestInput): Observable<LeaveRequest> {
    return this.api.post<LeaveRequest>(this.path, input);
  }

  act(id: number, action: LeaveAction): Observable<LeaveRequest> {
    return this.api.put<LeaveRequest>(`${this.path}/${id}/${action}`, {});
  }
}
