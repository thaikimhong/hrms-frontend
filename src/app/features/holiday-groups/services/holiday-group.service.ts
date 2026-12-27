import { Service } from '@angular/core';
import { ResourceService } from '../../../core/services/resource.service';
import { HolidayGroup, HolidayGroupInput } from '../models/holiday-group.models';

@Service()
export class HolidayGroupService extends ResourceService<HolidayGroup, HolidayGroupInput> {
  protected override readonly path = '/holiday-groups';
}
