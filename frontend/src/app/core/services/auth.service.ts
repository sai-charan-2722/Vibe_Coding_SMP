import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  studentId?: string;
  institution?: string;
  course?: string;
  year?: number;
  phone: string;
  profileImage?: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  role?: 'student' | 'admin';
  dateOfBirth?: string;
  address?: any;
  institution?: string;
  course?: string;
  year?: number;
  gpa?: number;
  familyIncome?: number;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = environment.apiUrl || 'http://localhost:5000/api';
  private readonly TOKEN_KEY = 'scholarship_token';
  private readonly USER_KEY = 'scholarship_user';

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);

  public currentUser$ = this.currentUserSubject.asObservable();
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();

  constructor(private http: HttpClient) {
    this.checkAuthStatus();
  }

  /**
   * Check if user is authenticated on app initialization
   */
  checkAuthStatus(): void {
    const token = this.getToken();
    const user = this.getStoredUser();
    
    if (token && user) {
      this.currentUserSubject.next(user);
      this.isLoggedInSubject.next(true);
      
      // Validate token with server
      this.getCurrentUser().subscribe({
        next: (response) => {
          this.currentUserSubject.next(response.data);
        },
        error: () => {
          this.logout();
        }
      });
    }
  }

  /**
   * User login
   */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        tap(response => {
          if (response.success) {
            this.setAuthData(response.token, response.user);
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * User registration
   */
  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, userData)
      .pipe(
        tap(response => {
          if (response.success) {
            this.setAuthData(response.token, response.user);
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * User logout
   */
  logout(): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/logout`, {})
      .pipe(
        tap(() => {
          this.clearAuthData();
        }),
        catchError(() => {
          // Clear auth data even if server request fails
          this.clearAuthData();
          return throwError('Logout failed');
        })
      );
  }

  /**
   * Get current user profile
   */
  getCurrentUser(): Observable<{success: boolean, data: User}> {
    return this.http.get<{success: boolean, data: User}>(`${this.API_URL}/auth/me`)
      .pipe(catchError(this.handleError));
  }

  /**
   * Update user profile
   */
  updateProfile(profileData: Partial<User>): Observable<{success: boolean, data: User, message: string}> {
    return this.http.put<{success: boolean, data: User, message: string}>(`${this.API_URL}/auth/profile`, profileData)
      .pipe(
        tap(response => {
          if (response.success) {
            this.currentUserSubject.next(response.data);
            this.setStoredUser(response.data);
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Change password
   */
  changePassword(passwordData: {currentPassword: string, newPassword: string}): Observable<{success: boolean, message: string}> {
    return this.http.put<{success: boolean, message: string}>(`${this.API_URL}/auth/change-password`, passwordData)
      .pipe(catchError(this.handleError));
  }

  /**
   * Upload profile image
   */
  uploadProfileImage(file: File): Observable<{success: boolean, data: {profileImage: string}, message: string}> {
    const formData = new FormData();
    formData.append('profileImage', file);
    
    return this.http.post<{success: boolean, data: {profileImage: string}, message: string}>(`${this.API_URL}/auth/upload-profile-image`, formData)
      .pipe(
        tap(response => {
          if (response.success) {
            const currentUser = this.currentUserSubject.value;
            if (currentUser) {
              const updatedUser = { ...currentUser, profileImage: response.data.profileImage };
              this.currentUserSubject.next(updatedUser);
              this.setStoredUser(updatedUser);
            }
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Get authentication token
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000;
      return Date.now() < expiry;
    } catch {
      return false;
    }
  }

  /**
   * Get current user value
   */
  getCurrentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Check if current user has specific role
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUserValue();
    return user?.role === role;
  }

  /**
   * Check if current user is student
   */
  isStudent(): boolean {
    return this.hasRole('student');
  }

  /**
   * Check if current user is admin
   */
  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  // Private helper methods

  private setAuthData(token: string, user: User): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    this.setStoredUser(user);
    this.currentUserSubject.next(user);
    this.isLoggedInSubject.next(true);
  }

  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
  }

  private setStoredUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  private getStoredUser(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An unknown error occurred';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    }
    
    return throwError(errorMessage);
  }
} 