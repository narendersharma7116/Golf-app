import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';

export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state) => {
  const token = localStorage.getItem('jwtToken');
  const userRole = localStorage.getItem('userRole');
  const expectedRole = route.data['role'];
  const router = inject(Router);

  console.log('AuthGuard:', { token, userRole, expectedRole, state: state.url });

  if (!token) {
    router.navigate(['/login']);
    return false;
  }

  if (expectedRole && expectedRole !== userRole) {
    console.warn(`Access denied: expected ${expectedRole}, but user is ${userRole}`);
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};
