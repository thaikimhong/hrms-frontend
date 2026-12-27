import { Service } from '@angular/core';
import { ResourceService } from '../../../core/services/resource.service';
import { Holiday, HolidayInput } from '../models/holiday.models';

@Service()
export class HolidayService extends ResourceService<Holiday, HolidayInput> {
  protected override readonly path = '/holidays';
}
