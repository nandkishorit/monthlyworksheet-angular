import { Injectable } from '@angular/core';

import {
  CanActivate,
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot
} from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    
    if (!this.authService.isLoggedIn()) {
        this.router.navigate(['/login']);
        return false;
    }

    const expectedRoles: string[] = route.data['roles'];  
    const token = this.authService.getToken(); 
    const decoded: any= this.authService.decodeToken(); 
   
    let userRoles: string[] = [];

    if (decoded && Object.keys(decoded).length > 0) {
      const roles: string = decoded.roles; 
      userRoles = roles.split(','); 
      if (expectedRoles && !expectedRoles.some(r => userRoles.includes(r))) {
        console.log('expectedRole------',expectedRoles);
        this.router.navigate(['/unauthorized']); 
        return false;
      }
    }
    return true;
  }
}
