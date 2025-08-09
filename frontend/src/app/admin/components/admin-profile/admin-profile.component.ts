import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService, User } from '../../../core/services/auth.service';

interface AdminProfile extends User {
  department?: string;
  position?: string;
  employeeId?: string;
  joiningDate?: string;
  lastLogin?: string;
  permissions?: string[];
}

interface SecurityLog {
  action: string;
  timestamp: Date;
  location: string;
  device: string;
  ipAddress: string;
}

@Component({
  selector: 'app-admin-profile',
  templateUrl: './admin-profile.component.html',
  styleUrls: ['./admin-profile.component.css']
})
export class AdminProfileComponent implements OnInit {
  profileForm: FormGroup;
  passwordForm: FormGroup;
  isLoading = false;
  isEditMode = false;
  avatar: string = '';
  adminProfile: AdminProfile = {
    _id: '',
    name: 'Administrator',
    email: 'admin@scholarship.edu',
    role: 'admin',
    phone: '+91 98765 43210',
    profileImage: '',
    createdAt: '2023-01-15',
    department: 'Student Affairs',
    position: 'Senior Administrator',
    employeeId: 'EMP2023001',
    joiningDate: '2023-01-15',
    lastLogin: new Date().toISOString()
  };

  securityLogs: SecurityLog[] = [
    {
      action: 'Login',
      timestamp: new Date(),
      location: 'Mumbai, India',
      device: 'Chrome on Windows',
      ipAddress: '192.168.1.1'
    },
    {
      action: 'Password Changed',
      timestamp: new Date(Date.now() - 86400000 * 2),
      location: 'Mumbai, India',
      device: 'Chrome on Windows',
      ipAddress: '192.168.1.1'
    },
    {
      action: 'Login',
      timestamp: new Date(Date.now() - 86400000 * 3),
      location: 'Mumbai, India',
      device: 'Firefox on Windows',
      ipAddress: '192.168.1.2'
    }
  ];

  notificationSettings = {
    applicationAlerts: true,
    systemAlerts: true,
    emailDigest: true,
    smsNotifications: false,
    weeklyReports: true
  };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.profileForm = this.createProfileForm();
    this.passwordForm = this.createPasswordForm();
  }

  ngOnInit(): void {
    this.loadProfile();
    this.generateAvatar();
  }

  private createProfileForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[\d\s-()]+$/)]],
      department: [''],
      position: [''],
      employeeId: [''],
      address: this.fb.group({
        street: [''],
        city: [''],
        state: [''],
        zipCode: ['', [Validators.pattern(/^\d{6}$/)]],
        country: ['India']
      })
    });
  }

  private createPasswordForm(): FormGroup {
    return this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  private passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    return newPassword && confirmPassword && newPassword.value !== confirmPassword.value 
      ? { passwordMismatch: true } : null;
  }

  private loadProfile(): void {
    this.profileForm.patchValue(this.adminProfile);
  }

  private generateAvatar(): void {
    const initials = this.adminProfile.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
    this.avatar = initials;
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    if (!this.isEditMode) {
      this.loadProfile(); // Reset form if canceling edit
    }
  }

  onAvatarChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.adminProfile.profileImage = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  saveProfile(): void {
    if (this.profileForm.valid) {
      this.isLoading = true;
      
      // Simulate API call
      setTimeout(() => {
        Object.assign(this.adminProfile, this.profileForm.value);
        this.isLoading = false;
        this.isEditMode = false;
        this.snackBar.open('Profile updated successfully!', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
      }, 1500);
    } else {
      this.markFormGroupTouched(this.profileForm);
    }
  }

  changePassword(): void {
    if (this.passwordForm.valid) {
      this.isLoading = true;
      
      // Simulate API call
      setTimeout(() => {
        this.isLoading = false;
        this.passwordForm.reset();
        this.snackBar.open('Password changed successfully!', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        
        // Add to security log
        this.securityLogs.unshift({
          action: 'Password Changed',
          timestamp: new Date(),
          location: 'Mumbai, India',
          device: 'Chrome on Windows',
          ipAddress: '192.168.1.1'
        });
      }, 1500);
    } else {
      this.markFormGroupTouched(this.passwordForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getErrorMessage(field: string, form: FormGroup = this.profileForm): string {
    const control = form.get(field);
    if (control?.hasError('required')) {
      return `${field} is required`;
    }
    if (control?.hasError('email')) {
      return 'Please enter a valid email';
    }
    if (control?.hasError('pattern')) {
      return `Please enter a valid ${field}`;
    }
    if (control?.hasError('maxlength')) {
      return `${field} is too long`;
    }
    if (control?.hasError('minlength')) {
      return `${field} is too short`;
    }
    if (form === this.passwordForm && form.hasError('passwordMismatch')) {
      return 'Passwords do not match';
    }
    return '';
  }

  exportProfile(): void {
    const profileData = {
      ...this.adminProfile,
      exportDate: new Date().toISOString(),
      securityLogs: this.securityLogs
    };
    
    const blob = new Blob([JSON.stringify(profileData, null, 2)], 
      { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `admin-profile-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  enableTwoFactor(): void {
    this.snackBar.open('Two-factor authentication setup initiated', 'Close', {
      duration: 3000
    });
  }

  deactivateAccount(): void {
    if (confirm('Are you sure you want to deactivate your account? This action cannot be undone.')) {
      this.snackBar.open('Account deactivation process started', 'Close', {
        duration: 3000,
        panelClass: ['warn-snackbar']
      });
    }
  }

  getLogIcon(action: string): string {
    switch (action.toLowerCase()) {
      case 'login': return 'login';
      case 'password changed': return 'lock';
      case 'logout': return 'logout';
      default: return 'info';
    }
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
} 
