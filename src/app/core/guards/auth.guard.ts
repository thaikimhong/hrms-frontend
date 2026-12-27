import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../auth/auth.service';

/** For protected pages: sends visitors to sign in, remembering where they were going. */
export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);

  return inject(AuthService)
    .ensureUser()
    .pipe(
      map(
        (user) =>
          !!user || router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }),
      ),
    );
};

/** For the sign-in page: someone already signed in goes to the dashboard. */
export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);

  return inject(AuthService)
    .ensureUser()
    .pipe(map((user) => !user || router.createUrlTree(['/dashboard'])));
};
