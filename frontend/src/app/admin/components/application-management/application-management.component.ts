import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { AdminService, ScholarshipApplicationAdmin } from '../../services/admin.service';

interface ApplicationFilter {
  search: string;
  status: string;
  scholarshipType: string;
  priority: string;
  dateRange: string;
  minAmount: number | null;
  maxAmount: number | null;
}

interface ApplicationStats {
  total: number;
  pending: number;
  underReview: number;
  approved: number;
  rejected: number;
  onHold: number;
  totalAmount: number;
  averageAmount: number;
}

@Component({
  selector: 'app-application-management',
  templateUrl: './application-management.component.html',
  styleUrls: ['./application-management.component.css']
})
export class ApplicationManagementComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<ScholarshipApplicationAdmin>();
  selection = new SelectionModel<ScholarshipApplicationAdmin>(true, []);
  
  displayedColumns: string[] = [
    'select', 'applicationId', 'student', 'scholarshipType', 
    'amountRequested', 'status', 'priority', 'applicationDate', 
    'eligibilityScore', 'actions'
  ];

  filterForm: FormGroup;
  applications: ScholarshipApplicationAdmin[] = [];
  filteredApplications: ScholarshipApplicationAdmin[] = [];
  isLoading = false;
  selectedApplications: ScholarshipApplicationAdmin[] = [];
  
  stats: ApplicationStats = {
    total: 0,
    pending: 0,
    underReview: 0,
    approved: 0,
    rejected: 0,
    onHold: 0,
    totalAmount: 0,
    averageAmount: 0
  };

  statusFilters = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'under-review', label: 'Under Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'on-hold', label: 'On Hold' }
  ];

  scholarshipTypeFilters = [
    { value: '', label: 'All Types' },
    { value: 'merit-based', label: 'Merit Based' },
    { value: 'need-based', label: 'Need Based' },
    { value: 'sports', label: 'Sports' },
    { value: 'arts', label: 'Arts & Culture' },
    { value: 'minority', label: 'Minority' },
    { value: 'other', label: 'Other' }
  ];

  priorityFilters = [
    { value: '', label: 'All Priorities' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' }
  ];

  dateRangeFilters = [
    { value: '', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' }
  ];

  // Mock data for demonstration
  mockApplications: ScholarshipApplicationAdmin[] = [
    {
      _id: '1',
      applicationId: 'SCH202401001',
      student: {
        _id: 'std1',
        name: 'Rajesh Kumar',
        email: 'rajesh@example.com',
        studentId: 'STU20240001',
        institution: 'IIT Delhi',
        course: 'Computer Science',
        year: 3,
        phone: '9876543210'
      },
      scholarshipType: 'merit-based',
      amountRequested: 50000,
      purpose: 'Academic expenses for final year project',
      academicDetails: {},
      financialDetails: {},
      documents: {},
      status: 'pending',
      applicationDate: '2024-01-15',
      priority: 'high',
      eligibilityScore: 85,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z'
    },
    {
      _id: '2',
      applicationId: 'SCH202401002',
      student: {
        _id: 'std2',
        name: 'Priya Sharma',
        email: 'priya@example.com',
        studentId: 'STU20240002',
        institution: 'DU',
        course: 'Economics',
        year: 2,
        phone: '9876543211'
      },
      scholarshipType: 'need-based',
      amountRequested: 30000,
      purpose: 'Financial assistance for education',
      academicDetails: {},
      financialDetails: {},
      documents: {},
      status: 'under-review',
      adminRemarks: 'Good academic record, reviewing financial documents',
      applicationDate: '2024-01-14',
      priority: 'medium',
      eligibilityScore: 78,
      createdAt: '2024-01-14T09:00:00Z',
      updatedAt: '2024-01-16T14:30:00Z'
    },
    {
      _id: '3',
      applicationId: 'SCH202401003',
      student: {
        _id: 'std3',
        name: 'Amit Singh',
        email: 'amit@example.com',
        studentId: 'STU20240003',
        institution: 'JNU',
        course: 'Political Science',
        year: 4,
        phone: '9876543212'
      },
      scholarshipType: 'sports',
      amountRequested: 25000,
      purpose: 'Sports equipment and training',
      academicDetails: {},
      financialDetails: {},
      documents: {},
      status: 'approved',
      approvedAmount: 25000,
      adminRemarks: 'Excellent sports achievements, approved full amount',
      applicationDate: '2024-01-10',
      priority: 'low',
      eligibilityScore: 92,
      createdAt: '2024-01-10T11:00:00Z',
      updatedAt: '2024-01-18T16:45:00Z'
    }
  ];

  constructor(
    private fb: FormBuilder,
    public adminService: AdminService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.createFilterForm();
  }

  ngOnInit() {
    this.loadApplications();
    this.calculateStats();
    this.setupFilters();
  }

  createFilterForm(): FormGroup {
    return this.fb.group({
      search: [''],
      status: [''],
      scholarshipType: [''],
      priority: [''],
      dateRange: [''],
      minAmount: [null],
      maxAmount: [null]
    });
  }

  loadApplications() {
    this.isLoading = true;
    
    // Using mock data for demonstration
    setTimeout(() => {
      this.applications = [...this.mockApplications];
      this.filteredApplications = [...this.applications];
      this.dataSource.data = this.filteredApplications;
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.calculateStats();
      this.isLoading = false;
    }, 1000);

    // Real API call (commented out)
    // this.adminService.getApplications().subscribe({
    //   next: (response) => {
    //     this.applications = response.data;
    //     this.filteredApplications = [...this.applications];
    //     this.dataSource.data = this.filteredApplications;
    //     this.calculateStats();
    //     this.isLoading = false;
    //   },
    //   error: (error) => {
    //     this.snackBar.open('Failed to load applications', 'Close', { duration: 3000 });
    //     this.isLoading = false;
    //   }
    // });
  }

  setupFilters() {
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  applyFilters() {
    const filters = this.filterForm.value;
    let filtered = [...this.applications];

    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(app => 
        app.applicationId.toLowerCase().includes(searchTerm) ||
        app.student.name.toLowerCase().includes(searchTerm) ||
        app.student.email.toLowerCase().includes(searchTerm) ||
        app.student.institution.toLowerCase().includes(searchTerm)
      );
    }

    // Status filter
    if (filters.status) {
      filtered = filtered.filter(app => app.status === filters.status);
    }

    // Scholarship type filter
    if (filters.scholarshipType) {
      filtered = filtered.filter(app => app.scholarshipType === filters.scholarshipType);
    }

    // Priority filter
    if (filters.priority) {
      filtered = filtered.filter(app => app.priority === filters.priority);
    }

    // Amount range filter
    if (filters.minAmount !== null) {
      filtered = filtered.filter(app => app.amountRequested >= filters.minAmount);
    }
    if (filters.maxAmount !== null) {
      filtered = filtered.filter(app => app.amountRequested <= filters.maxAmount);
    }

    // Date range filter
    if (filters.dateRange) {
      const now = new Date();
      const filterDate = new Date();
      
      switch (filters.dateRange) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case 'quarter':
          filterDate.setMonth(now.getMonth() - 3);
          break;
      }
      
      if (filters.dateRange !== '') {
        filtered = filtered.filter(app => new Date(app.applicationDate) >= filterDate);
      }
    }

    this.filteredApplications = filtered;
    this.dataSource.data = this.filteredApplications;
    this.calculateStats();
  }

  calculateStats() {
    const apps = this.filteredApplications;
    
    this.stats = {
      total: apps.length,
      pending: apps.filter(app => app.status === 'pending').length,
      underReview: apps.filter(app => app.status === 'under-review').length,
      approved: apps.filter(app => app.status === 'approved').length,
      rejected: apps.filter(app => app.status === 'rejected').length,
      onHold: apps.filter(app => app.status === 'on-hold').length,
      totalAmount: apps.reduce((sum, app) => sum + app.amountRequested, 0),
      averageAmount: apps.length > 0 ? Math.round(apps.reduce((sum, app) => sum + app.amountRequested, 0) / apps.length) : 0
    };
  }

  clearFilters() {
    this.filterForm.reset();
    this.filteredApplications = [...this.applications];
    this.dataSource.data = this.filteredApplications;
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
  viewApplication(application: ScholarshipApplicationAdmin) {
    // Open application details dialog
    console.log('View application:', application.applicationId);
  }

  editApplication(application: ScholarshipApplicationAdmin) {
    // Open edit dialog
    console.log('Edit application:', application.applicationId);
  }

  updateStatus(application: ScholarshipApplicationAdmin, newStatus: string) {
    this.isLoading = true;
    
    // Mock API call
    setTimeout(() => {
      const index = this.applications.findIndex(app => app._id === application._id);
      if (index > -1) {
        this.applications[index].status = newStatus;
        this.applications[index].updatedAt = new Date().toISOString();
        this.applyFilters();
      }
      this.snackBar.open(`Application ${application.applicationId} status updated to ${newStatus}`, 'Close', { duration: 3000 });
      this.isLoading = false;
    }, 500);
  }

  bulkUpdateStatus() {
    if (this.selection.selected.length === 0) {
      this.snackBar.open('Please select applications to update', 'Close', { duration: 3000 });
      return;
    }
    
    // Open bulk update dialog
    console.log('Bulk update selected applications:', this.selection.selected);
  }

  exportApplications() {
    // Export filtered applications to CSV/Excel
    console.log('Export applications:', this.filteredApplications.length);
    this.snackBar.open('Export functionality will be implemented', 'Close', { duration: 3000 });
  }

  // Utility methods
  getStatusClass(status: string): string {
    const statusClasses: {[key: string]: string} = {
      'pending': 'status-pending',
      'under-review': 'status-under-review',
      'approved': 'status-approved',
      'rejected': 'status-rejected',
      'on-hold': 'status-on-hold'
    };
    return statusClasses[status] || 'status-default';
  }

  getStatusIcon(status: string): string {
    const statusIcons: {[key: string]: string} = {
      'pending': 'schedule',
      'under-review': 'visibility',
      'approved': 'check_circle',
      'rejected': 'cancel',
      'on-hold': 'pause_circle_filled'
    };
    return statusIcons[status] || 'help';
  }

  getPriorityClass(priority: string): string {
    const priorityClasses: {[key: string]: string} = {
      'urgent': 'priority-urgent',
      'high': 'priority-high',
      'medium': 'priority-medium',
      'low': 'priority-low'
    };
    return priorityClasses[priority] || 'priority-default';
  }

  getPriorityIcon(priority: string): string {
    const priorityIcons: {[key: string]: string} = {
      'urgent': 'error',
      'high': 'keyboard_arrow_up',
      'medium': 'remove',
      'low': 'keyboard_arrow_down'
    };
    return priorityIcons[priority] || 'remove';
  }

  getScholarshipTypeIcon(type: string): string {
    const typeIcons: {[key: string]: string} = {
      'merit-based': 'school',
      'need-based': 'volunteer_activism',
      'sports': 'sports_soccer',
      'arts': 'palette',
      'minority': 'diversity_3',
      'other': 'category'
    };
    return typeIcons[type] || 'category';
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

  getEligibilityScoreClass(score: number): string {
    if (score >= 80) return 'score-excellent';
    if (score >= 70) return 'score-good';
    if (score >= 60) return 'score-average';
    return 'score-poor';
  }
} 
