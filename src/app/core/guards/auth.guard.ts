import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  console.log('Auth guard checking route:', state.url);
  console.log('Is authenticated:', authService.isAuthenticated());
  console.log('Current user:', authService.currentUser());

  if (authService.isAuthenticated()) {
    console.log('Auth guard: Access granted');
    return true;
  }

  console.log('Auth guard: Access denied, redirecting to login');
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};
