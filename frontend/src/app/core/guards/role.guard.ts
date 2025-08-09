import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    
    const expectedRole = route.data['expectedRole'];
    
    return this.authService.currentUser$.pipe(
      take(1),
      map(user => {
        if (user && user.role === expectedRole) {
          return true;
        } else {
          // Redirect to appropriate dashboard based on current user role
          if (user) {
            if (user.role === 'student') {
              this.router.navigate(['/student/dashboard']);
            } else if (user.role === 'admin') {
              this.router.navigate(['/admin/dashboard']);
            }
          } else {
            this.router.navigate(['/auth/login']);
          }
          return false;
        }
      })
    );
  }
} 