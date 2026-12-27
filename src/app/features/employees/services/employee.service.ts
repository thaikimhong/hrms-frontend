import { Service } from '@angular/core';
import { ResourceService } from '../../../core/services/resource.service';
import { Employee, EmployeeInput } from '../models/employee.models';

/** Employees are the API's users. */
@Service()
export class EmployeeService extends ResourceService<Employee, EmployeeInput> {
  protected override readonly path = '/users';
}
