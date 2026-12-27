import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { RoleRecord } from '../models/employee.models';

/** Read only: the screens need role names and ids, not role management. */
@Service()
export class RoleService {
  private readonly api = inject(ApiService);

  /** ADMIN and MANAGER only. */
  list(): Observable<RoleRecord[]> {
    return this.api.get<RoleRecord[]>('/roles');
  }
}
