import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (!this.authService.isAuthenticated()) {
      this.authService.logout(false);
      return this.router.createUrlTree(['/login']);
    }

    const allowedRoles = route.data['roles'] as UserRole[] | undefined;

    if (!allowedRoles || allowedRoles.length === 0) {
      return true;
    }

    if (this.authService.hasRole(allowedRoles)) {
      return true;
    }

    // Si no tiene permiso para la ruta, redirige a la vista principal de contratos
    return this.router.createUrlTree(['/contratos']);
  }
}