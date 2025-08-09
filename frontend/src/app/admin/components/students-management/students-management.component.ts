import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { AdminService, Student } from '../../services/admin.service';

interface StudentFilter {
  search: string;
  institution: string;
  course: string;
  year: string;
  gpaRange: string;
  incomeRange: string;
  status: string;
}

interface StudentStats {
  total: number;
  active: number;
  inactive: number;
  highPerformers: number;
  needsSupport: number;
  averageGpa: number;
  totalApplications: number;
  approvedApplications: number;
}

interface StudentDetails extends Student {
  address?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  guardian?: {
    name: string;
    phone: string;
    email: string;
    relationship: string;
  };
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  academicHistory?: AcademicRecord[];
  documents?: Document[];
  achievements?: Achievement[];
  isActive?: boolean;
  lastLogin?: string;
  totalScholarshipAmount?: number;
}

interface AcademicRecord {
  semester: string;
  year: number;
  gpa: number;
  credits: number;
  subjects: Course[];
}

interface Course {
  code: string;
  name: string;
  credits: number;
  grade: string;
  marks: number;
}

interface Document {
  type: string;
  name: string;
  uploadDate: string;
  verified: boolean;
  url: string;
}

interface Achievement {
  title: string;
  category: string;
  date: string;
  description: string;
  level: string;
}

@Component({
  selector: 'app-students-management',
  templateUrl: './students-management.component.html',
  styleUrls: ['./students-management.component.css']
})
export class StudentsManagementComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<StudentDetails>();
  selection = new SelectionModel<StudentDetails>(true, []);
  
  displayedColumns: string[] = [
    'select', 'student', 'contact', 'academic', 'performance', 
    'financial', 'applications', 'status', 'lastActivity', 'actions'
  ];

  filterForm: FormGroup;
  students: StudentDetails[] = [];
  filteredStudents: StudentDetails[] = [];
  isLoading = false;
  selectedView = 'grid'; // 'grid' or 'table'
  
  stats: StudentStats = {
    total: 0,
    active: 0,
    inactive: 0,
    highPerformers: 0,
    needsSupport: 0,
    averageGpa: 0,
    totalApplications: 0,
    approvedApplications: 0
  };

  institutionFilters = [
    { value: '', label: 'All Institutions' },
    { value: 'IIT Delhi', label: 'IIT Delhi' },
    { value: 'DU', label: 'Delhi University' },
    { value: 'JNU', label: 'Jawaharlal Nehru University' },
    { value: 'AIIMS', label: 'AIIMS Delhi' },
    { value: 'DTU', label: 'Delhi Technological University' }
  ];

  courseFilters = [
    { value: '', label: 'All Courses' },
    { value: 'Computer Science', label: 'Computer Science' },
    { value: 'Electronics', label: 'Electronics' },
    { value: 'Mechanical', label: 'Mechanical Engineering' },
    { value: 'Medicine', label: 'Medicine' },
    { value: 'Economics', label: 'Economics' },
    { value: 'Political Science', label: 'Political Science' }
  ];

  yearFilters = [
    { value: '', label: 'All Years' },
    { value: '1', label: '1st Year' },
    { value: '2', label: '2nd Year' },
    { value: '3', label: '3rd Year' },
    { value: '4', label: '4th Year' },
    { value: '5', label: '5th Year' },
    { value: '6', label: '6th Year' }
  ];

  gpaRangeFilters = [
    { value: '', label: 'All GPA' },
    { value: '9-10', label: '9.0 - 10.0 (Excellent)' },
    { value: '8-9', label: '8.0 - 8.9 (Very Good)' },
    { value: '7-8', label: '7.0 - 7.9 (Good)' },
    { value: '6-7', label: '6.0 - 6.9 (Average)' },
    { value: '0-6', label: 'Below 6.0 (Needs Support)' }
  ];

  incomeRangeFilters = [
    { value: '', label: 'All Income Levels' },
    { value: '0-100000', label: 'Below ₹1 Lakh' },
    { value: '100000-300000', label: '₹1-3 Lakhs' },
    { value: '300000-500000', label: '₹3-5 Lakhs' },
    { value: '500000-1000000', label: '₹5-10 Lakhs' },
    { value: '1000000+', label: 'Above ₹10 Lakhs' }
  ];

  statusFilters = [
    { value: '', label: 'All Students' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'graduated', label: 'Graduated' },
    { value: 'suspended', label: 'Suspended' }
  ];

  // Mock data for demonstration
  mockStudents: StudentDetails[] = [
    {
      _id: '1',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@example.com',
      studentId: 'STU20240001',
      institution: 'IIT Delhi',
      course: 'Computer Science',
      year: 3,
      phone: '9876543210',
      gpa: 8.5,
      familyIncome: 250000,
      applicationCount: 2,
      approvedCount: 1,
      createdAt: '2024-01-15T10:00:00Z',
      isActive: true,
      lastLogin: '2024-01-20T14:30:00Z',
      totalScholarshipAmount: 50000,
      address: {
        street: '123 Main Street',
        city: 'New Delhi',
        state: 'Delhi',
        zipCode: '110001',
        country: 'India'
      },
      guardian: {
        name: 'Suresh Kumar',
        phone: '9876543211',
        email: 'suresh@example.com',
        relationship: 'Father'
      }
    },
    {
      _id: '2',
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      studentId: 'STU20240002',
      institution: 'DU',
      course: 'Economics',
      year: 2,
      phone: '9876543212',
      gpa: 9.2,
      familyIncome: 180000,
      applicationCount: 3,
      approvedCount: 2,
      createdAt: '2024-01-14T09:00:00Z',
      isActive: true,
      lastLogin: '2024-01-19T16:45:00Z',
      totalScholarshipAmount: 75000,
      address: {
        street: '456 College Road',
        city: 'New Delhi',
        state: 'Delhi',
        zipCode: '110007',
        country: 'India'
      }
    },
    {
      _id: '3',
      name: 'Amit Singh',
      email: 'amit.singh@example.com',
      studentId: 'STU20240003',
      institution: 'JNU',
      course: 'Political Science',
      year: 4,
      phone: '9876543213',
      gpa: 7.8,
      familyIncome: 320000,
      applicationCount: 1,
      approvedCount: 1,
      createdAt: '2024-01-10T11:00:00Z',
      isActive: true,
      lastLogin: '2024-01-18T12:20:00Z',
      totalScholarshipAmount: 25000
    },
    {
      _id: '4',
      name: 'Anjali Patel',
      email: 'anjali.patel@example.com',
      studentId: 'STU20240004',
      institution: 'DTU',
      course: 'Electronics',
      year: 1,
      phone: '9876543214',
      gpa: 8.9,
      familyIncome: 150000,
      applicationCount: 1,
      approvedCount: 0,
      createdAt: '2024-01-12T08:00:00Z',
      isActive: true,
      lastLogin: '2024-01-21T10:15:00Z',
      totalScholarshipAmount: 0
    }
  ];

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.createFilterForm();
  }

  ngOnInit() {
    this.loadStudents();
    this.calculateStats();
    this.setupFilters();
  }

  createFilterForm(): FormGroup {
    return this.fb.group({
      search: [''],
      institution: [''],
      course: [''],
      year: [''],
      gpaRange: [''],
      incomeRange: [''],
      status: ['']
    });
  }

  loadStudents() {
    this.isLoading = true;
    
    // Using mock data for demonstration
    setTimeout(() => {
      this.students = [...this.mockStudents];
      this.filteredStudents = [...this.students];
      this.dataSource.data = this.filteredStudents;
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.calculateStats();
      this.isLoading = false;
    }, 1000);
  }

  setupFilters() {
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  applyFilters() {
    const filters = this.filterForm.value;
    let filtered = [...this.students];

    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(student => 
        student.name.toLowerCase().includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm) ||
        student.studentId.toLowerCase().includes(searchTerm) ||
        student.institution.toLowerCase().includes(searchTerm) ||
        student.phone.includes(searchTerm)
      );
    }

    // Institution filter
    if (filters.institution) {
      filtered = filtered.filter(student => student.institution === filters.institution);
    }

    // Course filter
    if (filters.course) {
      filtered = filtered.filter(student => student.course === filters.course);
    }

    // Year filter
    if (filters.year) {
      filtered = filtered.filter(student => student.year.toString() === filters.year);
    }

    // GPA range filter
    if (filters.gpaRange) {
      const [min, max] = filters.gpaRange.split('-').map(Number);
      if (max) {
        filtered = filtered.filter(student => student.gpa >= min && student.gpa <= max);
      } else {
        filtered = filtered.filter(student => student.gpa < min);
      }
    }

    // Income range filter
    if (filters.incomeRange) {
      if (filters.incomeRange.includes('+')) {
        const min = parseInt(filters.incomeRange.split('+')[0]);
        filtered = filtered.filter(student => student.familyIncome >= min);
      } else {
        const [min, max] = filters.incomeRange.split('-').map(Number);
        filtered = filtered.filter(student => student.familyIncome >= min && student.familyIncome <= max);
      }
    }

    // Status filter
    if (filters.status) {
      if (filters.status === 'active') {
        filtered = filtered.filter(student => student.isActive);
      } else if (filters.status === 'inactive') {
        filtered = filtered.filter(student => !student.isActive);
      }
    }

    this.filteredStudents = filtered;
    this.dataSource.data = this.filteredStudents;
    this.calculateStats();
  }

  calculateStats() {
    const students = this.filteredStudents;
    
    this.stats = {
      total: students.length,
      active: students.filter(s => s.isActive).length,
      inactive: students.filter(s => !s.isActive).length,
      highPerformers: students.filter(s => s.gpa >= 8.5).length,
      needsSupport: students.filter(s => s.gpa < 6.0).length,
      averageGpa: students.length > 0 ? 
        Math.round((students.reduce((sum, s) => sum + s.gpa, 0) / students.length) * 100) / 100 : 0,
      totalApplications: students.reduce((sum, s) => sum + (s.applicationCount || 0), 0),
      approvedApplications: students.reduce((sum, s) => sum + (s.approvedCount || 0), 0)
    };
  }

  clearFilters() {
    this.filterForm.reset();
    this.filteredStudents = [...this.students];
    this.dataSource.data = this.filteredStudents;
    this.calculateStats();
  }

  // Selection methods
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  // Action methods
  viewStudent(student: StudentDetails) {
    console.log('View student details:', student.studentId);
    // Open student details dialog
  }

  editStudent(student: StudentDetails) {
    console.log('Edit student:', student.studentId);
    // Open edit student dialog
  }

  toggleStudentStatus(student: StudentDetails) {
    this.isLoading = true;
    
    setTimeout(() => {
      const index = this.students.findIndex(s => s._id === student._id);
      if (index > -1) {
        this.students[index].isActive = !this.students[index].isActive;
        this.applyFilters();
      }
      this.snackBar.open(
        `Student ${student.name} ${student.isActive ? 'activated' : 'deactivated'}`, 
        'Close', 
        { duration: 3000 }
      );
      this.isLoading = false;
    }, 500);
  }

  bulkAction(action: string) {
    if (this.selection.selected.length === 0) {
      this.snackBar.open('Please select students to perform bulk action', 'Close', { duration: 3000 });
      return;
    }
    
    console.log(`Bulk ${action} for selected students:`, this.selection.selected);
    this.snackBar.open(`Bulk ${action} functionality will be implemented`, 'Close', { duration: 3000 });
  }

  exportStudents() {
    console.log('Export students:', this.filteredStudents.length);
    this.snackBar.open('Export functionality will be implemented', 'Close', { duration: 3000 });
  }

  sendNotification() {
    if (this.selection.selected.length === 0) {
      this.snackBar.open('Please select students to send notification', 'Close', { duration: 3000 });
      return;
    }
    
    console.log('Send notification to selected students:', this.selection.selected);
    this.snackBar.open('Notification functionality will be implemented', 'Close', { duration: 3000 });
  }

  // Utility methods
  getPerformanceClass(gpa: number): string {
    if (gpa >= 9) return 'performance-excellent';
    if (gpa >= 8) return 'performance-very-good';
    if (gpa >= 7) return 'performance-good';
    if (gpa >= 6) return 'performance-average';
    return 'performance-poor';
  }

  getPerformanceLabel(gpa: number): string {
    if (gpa >= 9) return 'Excellent';
    if (gpa >= 8) return 'Very Good';
    if (gpa >= 7) return 'Good';
    if (gpa >= 6) return 'Average';
    return 'Needs Support';
  }

  getIncomeLevel(income: number): string {
    if (income < 100000) return 'Very Low';
    if (income < 300000) return 'Low';
    if (income < 500000) return 'Medium';
    if (income < 1000000) return 'High';
    return 'Very High';
  }

  getIncomeLevelClass(income: number): string {
    if (income < 100000) return 'income-very-low';
    if (income < 300000) return 'income-low';
    if (income < 500000) return 'income-medium';
    if (income < 1000000) return 'income-high';
    return 'income-very-high';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getTimeSince(date: string): string {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  }

  getStatusIcon(isActive: boolean | undefined): string {
    return isActive === true ? 'check_circle' : 'cancel';
  }

  getStatusClass(isActive: boolean | undefined): string {
    return isActive === true ? 'status-active' : 'status-inactive';
  }
} 