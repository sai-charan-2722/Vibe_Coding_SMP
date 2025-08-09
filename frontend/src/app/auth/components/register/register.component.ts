import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  loading = false;
  hidePassword = true;
  hideConfirmPassword = true;
  currentStep = 1;
  totalSteps = 2;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    
    // Redirect if already logged in
    if (this.authService.isAuthenticated()) {
      this.redirectToDashboard();
    }
  }

  initializeForm(): void {
    this.registerForm = this.formBuilder.group({
      // Basic Information
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      
      // Student Information
      dateOfBirth: ['', [Validators.required]],
      institution: ['', [Validators.required]],
      course: ['', [Validators.required]],
      year: ['', [Validators.required, Validators.min(1), Validators.max(6)]],
      gpa: ['', [Validators.required, Validators.min(0), Validators.max(10)]],
      familyIncome: ['', [Validators.required, Validators.min(0)]],
      
      // Address
      street: [''],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      zipCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      country: ['India']
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
    } else if (confirmPassword?.hasError('passwordMismatch')) {
      confirmPassword.setErrors(null);
    }
    
    return null;
  }

  nextStep(): void {
    const step1Fields = ['name', 'email', 'password', 'confirmPassword', 'phone'];
    const step1Valid = step1Fields.every(field => {
      const control = this.registerForm.get(field);
      return control && control.valid;
    });

    if (step1Valid && this.currentStep === 1) {
      this.currentStep = 2;
    } else {
      this.markFieldsAsTouched(step1Fields);
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep = 1;
    }
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.loading = true;
    const formValue = this.registerForm.value;
    
    const registerData = {
      name: formValue.name,
      email: formValue.email,
      password: formValue.password,
      phone: formValue.phone,
      role: 'student' as 'student',
      dateOfBirth: formValue.dateOfBirth,
      institution: formValue.institution,
      course: formValue.course,
      year: parseInt(formValue.year),
      gpa: parseFloat(formValue.gpa),
      familyIncome: parseFloat(formValue.familyIncome),
      address: {
        street: formValue.street,
        city: formValue.city,
        state: formValue.state,
        zipCode: formValue.zipCode,
        country: formValue.country
      }
    };

    this.authService.register(registerData).subscribe({
      next: (response) => {
        this.loading = false;
        this.showSuccess('Registration successful! Welcome to the platform.');
        this.redirectToDashboard();
      },
      error: (error) => {
        this.loading = false;
        this.showError(error || 'Registration failed. Please try again.');
      }
    });
  }

  redirectToDashboard(): void {
    const user = this.authService.getCurrentUserValue();
    if (user && user.role === 'student') {
      this.router.navigate(['/student/dashboard']);
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  // Form validation helpers
  hasError(field: string, error: string): boolean {
    const control = this.registerForm.get(field);
    return !!(control && control.hasError(error) && (control.dirty || control.touched));
  }

  getErrorMessage(field: string): string {
    const control = this.registerForm.get(field);
    
    if (control?.hasError('required')) {
      return `${this.getFieldLabel(field)} is required`;
    }
    
    if (control?.hasError('email')) {
      return 'Please enter a valid email address';
    }
    
    if (control?.hasError('minlength')) {
      const requiredLength = control.errors?.['minlength']?.requiredLength;
      return `${this.getFieldLabel(field)} must be at least ${requiredLength} characters long`;
    }
    
    if (control?.hasError('pattern')) {
      if (field === 'phone') {
        return 'Phone number must be 10 digits';
      }
      if (field === 'zipCode') {
        return 'ZIP code must be 6 digits';
      }
    }
    
    if (control?.hasError('min')) {
      const min = control.errors?.['min']?.min;
      return `${this.getFieldLabel(field)} must be at least ${min}`;
    }
    
    if (control?.hasError('max')) {
      const max = control.errors?.['max']?.max;
      return `${this.getFieldLabel(field)} cannot exceed ${max}`;
    }
    
    if (control?.hasError('passwordMismatch')) {
      return 'Passwords do not match';
    }
    
    return '';
  }

  private getFieldLabel(field: string): string {
    const labels: { [key: string]: string } = {
      name: 'Name',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      phone: 'Phone',
      dateOfBirth: 'Date of Birth',
      institution: 'Institution',
      course: 'Course',
      year: 'Year',
      gpa: 'GPA',
      familyIncome: 'Family Income',
      street: 'Street',
      city: 'City',
      state: 'State',
      zipCode: 'ZIP Code',
      country: 'Country'
    };
    return labels[field] || field;
  }

  private markFieldsAsTouched(fields: string[]): void {
    fields.forEach(field => {
      const control = this.registerForm.get(field);
      control?.markAsTouched({ onlySelf: true });
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(field => {
      const control = this.registerForm.get(field);
      control?.markAsTouched({ onlySelf: true });
    });
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }
} 