import { Service } from '@angular/core';
import { ResourceService } from '../../../core/services/resource.service';
import { Position, PositionInput } from '../models/position.models';

@Service()
export class PositionService extends ResourceService<Position, PositionInput> {
  protected override readonly path = '/positions';
}
