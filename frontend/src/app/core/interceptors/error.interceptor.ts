import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private snackBar: MatSnackBar,
    private router: Router,
    private authService: AuthService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An unknown error occurred';
        
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        }

        // Handle specific error status codes
        switch (error.status) {
          case 401:
            // Unauthorized - redirect to login
            this.authService.logout().subscribe(() => {
              this.router.navigate(['/auth/login']);
            });
            errorMessage = 'Session expired. Please login again.';
            break;
          
          case 403:
            // Forbidden - show error but don't redirect
            errorMessage = 'Access denied. You do not have permission to perform this action.';
            break;
          
          case 404:
            errorMessage = 'Resource not found.';
            break;
          
          case 422:
            // Validation error - use server message
            break;
          
          case 500:
            errorMessage = 'Server error. Please try again later.';
            break;
          
          case 0:
            // Network error
            errorMessage = 'Network error. Please check your connection.';
            break;
        }

        // Show error message to user (except for auth requests which handle their own errors)
        if (!req.url.includes('/auth/')) {
          this.showError(errorMessage);
        }

        return throwError(() => errorMessage);
      })
    );
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
  }
} 