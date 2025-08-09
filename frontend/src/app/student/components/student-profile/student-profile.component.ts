import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService, User } from '../../../core/services/auth.service';

interface StudentProfile extends User {
  studentId?: string;
  dateOfBirth?: string;
  gpa?: number;
  familyIncome?: number;
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  guardian?: {
    name: string;
    relationship: string;
    phone: string;
    email: string;
  };
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

interface AcademicRecord {
  semester: string;
  year: number;
  courses: Course[];
  semesterGPA: number;
  credits: number;
}

interface Course {
  code: string;
  name: string;
  credits: number;
  grade: string;
  instructor: string;
}

interface Document {
  id: string;
  name: string;
  type: 'transcript' | 'certificate' | 'recommendation' | 'other';
  status: 'verified' | 'pending' | 'rejected';
  uploadDate: Date;
  size: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  category: string;
  date: Date;
  issuer: string;
  verificationStatus: 'verified' | 'pending' | 'rejected';
}

interface Activity {
  id: string;
  title: string;
  description: string;
  type: 'volunteer' | 'sports' | 'cultural' | 'academic' | 'leadership';
  startDate: Date;
  endDate?: Date;
  role: string;
  hoursPerWeek?: number;
}

@Component({
  selector: 'app-student-profile',
  templateUrl: './student-profile.component.html',
  styleUrls: ['./student-profile.component.css']
})
export class StudentProfileComponent implements OnInit {
  profileForm: FormGroup;
  isEditMode = false;
  isLoading = false;
  avatar: string = '';
  
  studentProfile: StudentProfile = {
    _id: 'student001',
    name: 'Priya Sharma',
    email: 'priya.sharma@student.edu',
    role: 'student',
    phone: '+91 98765 43210',
    profileImage: '',
    createdAt: '2023-09-01',
    studentId: 'STU2023001',
    institution: 'Mumbai University',
    course: 'Computer Science Engineering',
    year: 3,
    dateOfBirth: '2002-05-15',
    gpa: 8.5,
    familyIncome: 500000,
    address: {
      street: '123 Main Street, Andheri',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001',
      country: 'India'
    },
    guardian: {
      name: 'Rajesh Sharma',
      relationship: 'Father',
      phone: '+91 98765 43211',
      email: 'rajesh.sharma@email.com'
    },
    emergencyContact: {
      name: 'Sunita Sharma',
      relationship: 'Mother',
      phone: '+91 98765 43212'
    }
  };

  academicHistory: AcademicRecord[] = [
    {
      semester: 'Fall 2023',
      year: 3,
      semesterGPA: 8.7,
      credits: 24,
      courses: [
        { code: 'CS301', name: 'Data Structures & Algorithms', credits: 4, grade: 'A', instructor: 'Dr. Patel' },
        { code: 'CS302', name: 'Database Management Systems', credits: 4, grade: 'A-', instructor: 'Dr. Kumar' },
        { code: 'CS303', name: 'Operating Systems', credits: 4, grade: 'B+', instructor: 'Dr. Singh' },
        { code: 'CS304', name: 'Computer Networks', credits: 4, grade: 'A', instructor: 'Dr. Gupta' },
        { code: 'MA301', name: 'Discrete Mathematics', credits: 4, grade: 'B+', instructor: 'Dr. Joshi' },
        { code: 'EN301', name: 'Technical Communication', credits: 4, grade: 'A-', instructor: 'Prof. Mishra' }
      ]
    },
    {
      semester: 'Spring 2023',
      year: 2,
      semesterGPA: 8.3,
      credits: 24,
      courses: [
        { code: 'CS201', name: 'Object Oriented Programming', credits: 4, grade: 'A', instructor: 'Dr. Sharma' },
        { code: 'CS202', name: 'Computer Organization', credits: 4, grade: 'B+', instructor: 'Dr. Rao' },
        { code: 'CS203', name: 'Software Engineering', credits: 4, grade: 'A-', instructor: 'Dr. Verma' },
        { code: 'MA201', name: 'Linear Algebra', credits: 4, grade: 'B+', instructor: 'Dr. Nair' },
        { code: 'PH201', name: 'Engineering Physics', credits: 4, grade: 'A-', instructor: 'Dr. Reddy' },
        { code: 'EN201', name: 'Professional Ethics', credits: 4, grade: 'A', instructor: 'Prof. Tiwari' }
      ]
    }
  ];

  documents: Document[] = [
    {
      id: 'doc1',
      name: 'Official Transcript - Semester 5',
      type: 'transcript',
      status: 'verified',
      uploadDate: new Date('2023-11-15'),
      size: '2.1 MB'
    },
    {
      id: 'doc2',
      name: 'Programming Competition Certificate',
      type: 'certificate',
      status: 'verified',
      uploadDate: new Date('2023-10-20'),
      size: '1.5 MB'
    },
    {
      id: 'doc3',
      name: 'Letter of Recommendation - Dr. Patel',
      type: 'recommendation',
      status: 'pending',
      uploadDate: new Date('2023-11-01'),
      size: '0.8 MB'
    }
  ];

  achievements: Achievement[] = [
    {
      id: 'ach1',
      title: 'First Prize - State Level Programming Contest',
      description: 'Won first place in Maharashtra State Programming Competition with innovative algorithm design',
      category: 'Academic Excellence',
      date: new Date('2023-10-15'),
      issuer: 'Maharashtra Education Board',
      verificationStatus: 'verified'
    },
    {
      id: 'ach2',
      title: 'Dean\'s List - Academic Excellence',
      description: 'Recognized for maintaining GPA above 8.5 for consecutive semesters',
      category: 'Academic Recognition',
      date: new Date('2023-09-30'),
      issuer: 'Mumbai University',
      verificationStatus: 'verified'
    },
    {
      id: 'ach3',
      title: 'Community Service Award',
      description: 'Awarded for 100+ hours of community service in digital literacy program',
      category: 'Community Service',
      date: new Date('2023-08-20'),
      issuer: 'Local NGO - DigitalIndia',
      verificationStatus: 'pending'
    }
  ];

  activities: Activity[] = [
    {
      id: 'act1',
      title: 'Computer Science Society - President',
      description: 'Leading the university computer science society, organizing events and workshops',
      type: 'leadership',
      startDate: new Date('2023-07-01'),
      role: 'President',
      hoursPerWeek: 10
    },
    {
      id: 'act2',
      title: 'Digital Literacy Volunteer',
      description: 'Teaching basic computer skills to underprivileged children',
      type: 'volunteer',
      startDate: new Date('2023-01-15'),
      role: 'Volunteer Instructor',
      hoursPerWeek: 5
    },
    {
      id: 'act3',
      title: 'Inter-University Cricket Team',
      description: 'Representing university in inter-collegiate cricket tournaments',
      type: 'sports',
      startDate: new Date('2022-09-01'),
      role: 'Team Member',
      hoursPerWeek: 8
    }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.profileForm = this.createProfileForm();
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
      dateOfBirth: [''],
      address: this.fb.group({
        street: [''],
        city: [''],
        state: [''],
        zipCode: ['', [Validators.pattern(/^\d{6}$/)]],
        country: ['India']
      }),
      guardian: this.fb.group({
        name: [''],
        relationship: [''],
        phone: [''],
        email: ['', [Validators.email]]
      }),
      emergencyContact: this.fb.group({
        name: [''],
        phone: [''],
        relationship: ['']
      })
    });
  }

  private loadProfile(): void {
    this.profileForm.patchValue(this.studentProfile);
  }

  private generateAvatar(): void {
    const initials = this.studentProfile.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
    this.avatar = initials;
  }

  toggleEditMode(): void {
    this.isEditMode = !this.isEditMode;
    if (!this.isEditMode) {
      this.loadProfile();
    }
  }

  onAvatarChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.studentProfile.profileImage = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  saveProfile(): void {
    if (this.profileForm.valid) {
      this.isLoading = true;
      
      setTimeout(() => {
        Object.assign(this.studentProfile, this.profileForm.value);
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

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getErrorMessage(field: string): string {
    const control = this.profileForm.get(field);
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
    return '';
  }

  getGradeClass(grade: string): string {
    return `grade-${grade.toLowerCase().replace('+', 'plus').replace('-', 'minus')}`;
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'Academic Excellence': '#3f51b5',
      'Academic Recognition': '#4caf50',
      'Community Service': '#ff9800',
      'Sports': '#e91e63',
      'Leadership': '#9c27b0',
      'Cultural': '#00bcd4'
    };
    return colors[category] || '#757575';
  }

  getActivityIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'volunteer': 'volunteer_activism',
      'sports': 'sports',
      'cultural': 'theater_comedy',
      'academic': 'school',
      'leadership': 'groups'
    };
    return icons[type] || 'event';
  }

  downloadDocument(doc: Document): void {
    this.snackBar.open(`Downloading ${doc.name}...`, 'Close', { duration: 2000 });
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  calculateCGPA(): number {
    if (this.academicHistory.length === 0) return 0;
    const totalGradePoints = this.academicHistory.reduce((sum, record) => sum + (record.semesterGPA * record.credits), 0);
    const totalCredits = this.academicHistory.reduce((sum, record) => sum + record.credits, 0);
    return Number((totalGradePoints / totalCredits).toFixed(2));
  }

  getTotalCredits(): number {
    return this.academicHistory.reduce((sum, record) => sum + record.credits, 0);
  }
} 