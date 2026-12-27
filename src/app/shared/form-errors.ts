import { FieldTree, ValidationError } from '@angular/forms/signals';
import { ApiError } from '../core/services/api.service';

/** The message to show under a field, once the user has had a chance to fill it in. */
export function errorOf(field: FieldTree<string>): string | null {
  const state = field();
  return state.touched() ? (state.errors()[0]?.message ?? null) : null;
}

/** Puts the API's per-field messages on the matching form fields. */
export function serverErrors<T extends object>(
  error: ApiError,
  form: FieldTree<T>,
  model: T,
): ValidationError.WithOptionalFieldTree[] {
  const fields = form as unknown as Record<string, FieldTree<unknown>>;

  return Object.entries(error.fields)
    .filter(([name]) => Object.hasOwn(model, name))
    .map(([name, message]) => ({ kind: 'server', message, fieldTree: fields[name] }));
}
