import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from 'src/app/presentation/pages/auth/interfaces/RoleEnum';
import { AuthService } from '../services/auth.service';

export const roomGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (!token) {
    return router.createUrlTree(['/login']);
  }

  try {
    if (authService.getUserRole() !== Role.User) {
    return true;
    } else {
      return router.createUrlTree(['/unauthorized']);      
    }
  } catch {
    return router.createUrlTree(['/unauthorized']);
  }
};
