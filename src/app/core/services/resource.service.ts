import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

/**
 * The five requests every REST resource of the API has. A feature service extends
 * it with its path and types.
 */
export abstract class ResourceService<T, TInput> {
  private readonly api = inject(ApiService);
  protected abstract readonly path: string;

  list(): Observable<T[]> {
    return this.api.get<T[]>(this.path);
  }

  get(id: number): Observable<T> {
    return this.api.get<T>(`${this.path}/${id}`);
  }

  create(input: TInput): Observable<T> {
    return this.api.post<T>(this.path, input);
  }

  /** PUT replaces the whole record, so send every field that should be kept. */
  update(id: number, input: TInput): Observable<T> {
    return this.api.put<T>(`${this.path}/${id}`, input);
  }

  delete(id: number): Observable<void> {
    return this.api.delete(`${this.path}/${id}`);
  }
}
