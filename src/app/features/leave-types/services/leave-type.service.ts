import { Service } from '@angular/core';
import { ResourceService } from '../../../core/services/resource.service';
import { LeaveType, LeaveTypeInput } from '../models/leave-type.models';

@Service()
export class LeaveTypeService extends ResourceService<LeaveType, LeaveTypeInput> {
  protected override readonly path = '/leave-types';
}
