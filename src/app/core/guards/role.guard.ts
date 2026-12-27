import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { Role } from '../auth/auth.models';
import { AuthService } from '../auth/auth.service';

/**
 * Limits a route to the roles in `data: { roles }`. This only keeps people off
 * screens that would not work for them: the API enforces permissions itself.
 * Use after authGuard.
 */
export const roleGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const roles = route.data['roles'] as readonly Role[] | undefined;

  return inject(AuthService)
    .ensureUser()
    .pipe(
      map(
        (user) =>
          !roles || (!!user && roles.includes(user.role)) || router.createUrlTree(['/dashboard']),
      ),
    );
};
