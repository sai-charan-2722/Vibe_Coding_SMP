import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Student Scholarship Management';
  isLoggedIn$: Observable<boolean>;
  currentUser$: Observable<any>;
  isSidenavOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.isLoggedIn$ = this.authService.isLoggedIn$;
    this.currentUser$ = this.authService.currentUser$;
  }

  ngOnInit() {
    // Check if user is already logged in
    this.authService.checkAuthStatus();
  }

  toggleSidenav() {
    this.isSidenavOpen = !this.isSidenavOpen;
  }

  onLogout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        // Force logout on client side even if server call fails
        this.router.navigate(['/auth/login']);
      }
    });
  }

  navigateToProfile() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        if (user.role === 'student') {
          this.router.navigate(['/student/profile']);
        } else if (user.role === 'admin') {
          this.router.navigate(['/admin/profile']);
        }
      }
    });
  }

  navigateToDashboard() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        if (user.role === 'student') {
          this.router.navigate(['/student/dashboard']);
        } else if (user.role === 'admin') {
          this.router.navigate(['/admin/dashboard']);
        }
      }
    });
  }
} 