import { Service } from '@angular/core';
import { ResourceService } from '../../../core/services/resource.service';
import { Department, DepartmentInput } from '../models/department.models';

@Service()
export class DepartmentService extends ResourceService<Department, DepartmentInput> {
  protected override readonly path = '/departments';
}
