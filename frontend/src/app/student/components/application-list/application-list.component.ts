import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ScholarshipService, ScholarshipApplication } from '../../services/scholarship.service';

interface ApplicationFilter {
  status: string;
  scholarshipType: string;
  dateRange: string;
  searchTerm: string;
}

interface ApplicationStats {
  total: number;
  pending: number;
  underReview: number;
  approved: number;
  rejected: number;
  onHold: number;
}

@Component({
  selector: 'app-application-list',
  templateUrl: './application-list.component.html',
  styleUrls: ['./application-list.component.css']
})
export class ApplicationListComponent implements OnInit {
  applications: ScholarshipApplication[] = [];
  filteredApplications: ScholarshipApplication[] = [];
  isLoading = false;
  
  filter: ApplicationFilter = {
    status: 'all',
    scholarshipType: 'all',
    dateRange: 'all',
    searchTerm: ''
  };

  stats: ApplicationStats = {
    total: 0,
    pending: 0,
    underReview: 0,
    approved: 0,
    rejected: 0,
    onHold: 0
  };

  statusFilters = [
    { value: 'all', label: 'All Applications', count: 0 },
    { value: 'pending', label: 'Pending', count: 0 },
    { value: 'under-review', label: 'Under Review', count: 0 },
    { value: 'approved', label: 'Approved', count: 0 },
    { value: 'rejected', label: 'Rejected', count: 0 },
    { value: 'on-hold', label: 'On Hold', count: 0 }
  ];

  scholarshipTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'merit-based', label: 'Merit Based' },
    { value: 'need-based', label: 'Need Based' },
    { value: 'sports', label: 'Sports' },
    { value: 'arts', label: 'Arts' },
    { value: 'minority', label: 'Minority' },
    { value: 'other', label: 'Other' }
  ];

  dateRanges = [
    { value: 'all', label: 'All Time' },
    { value: 'last7days', label: 'Last 7 Days' },
    { value: 'last30days', label: 'Last 30 Days' },
    { value: 'last90days', label: 'Last 90 Days' },
    { value: 'thisYear', label: 'This Year' }
  ];

  // Mock data for demonstration
  mockApplications: ScholarshipApplication[] = [
    {
      _id: 'app1',
      applicationId: 'SCH2023001',
      scholarshipType: 'merit-based',
      amountRequested: 50000,
      purpose: 'To support my computer science education and research in AI/ML',
      academicDetails: {
        previousYearMarks: 88.5,
        currentSemesterGPA: 8.7,
        extracurricularActivities: 'Programming competitions, coding clubs',
        achievements: 'First prize in state programming contest'
      },
      financialDetails: {
        familyIncome: 300000,
        fatherOccupation: 'Teacher',
        motherOccupation: 'Housewife',
        numberOfDependents: 4
      },
      status: 'under-review',
      applicationDate: '2023-11-15',
      adminRemarks: 'Application is being reviewed by the academic committee',
      eligibilityScore: 85,
      createdAt: '2023-11-15'
    },
    {
      _id: 'app2',
      applicationId: 'SCH2023002',
      scholarshipType: 'need-based',
      amountRequested: 75000,
      purpose: 'Financial assistance for tuition fees and study materials',
      academicDetails: {
        previousYearMarks: 82.0,
        currentSemesterGPA: 8.2,
        extracurricularActivities: 'Community service, volunteer work',
        achievements: 'Excellence in academics and social service'
      },
      financialDetails: {
        familyIncome: 180000,
        fatherOccupation: 'Farmer',
        motherOccupation: 'Homemaker',
        numberOfDependents: 5
      },
      status: 'approved',
      applicationDate: '2023-10-20',
      adminRemarks: 'Approved for ₹60,000. Disbursement will be processed shortly.',
      eligibilityScore: 92,
      createdAt: '2023-10-20'
    },
    {
      _id: 'app3',
      applicationId: 'SCH2023003',
      scholarshipType: 'sports',
      amountRequested: 40000,
      purpose: 'Support for sports equipment and training expenses',
      academicDetails: {
        previousYearMarks: 75.5,
        currentSemesterGPA: 7.8,
        extracurricularActivities: 'University cricket team captain',
        achievements: 'State level cricket champion, leadership skills'
      },
      financialDetails: {
        familyIncome: 450000,
        fatherOccupation: 'Business',
        motherOccupation: 'Teacher',
        numberOfDependents: 3
      },
      status: 'pending',
      applicationDate: '2023-11-25',
      adminRemarks: '',
      eligibilityScore: 78,
      createdAt: '2023-11-25'
    },
    {
      _id: 'app4',
      applicationId: 'SCH2023004',
      scholarshipType: 'arts',
      amountRequested: 35000,
      purpose: 'Support for art supplies and exhibition participation',
      academicDetails: {
        previousYearMarks: 91.0,
        currentSemesterGPA: 9.1,
        extracurricularActivities: 'Art society president, cultural events organizer',
        achievements: 'Multiple art competition wins, cultural leadership'
      },
      financialDetails: {
        familyIncome: 250000,
        fatherOccupation: 'Artist',
        motherOccupation: 'Designer',
        numberOfDependents: 2
      },
      status: 'rejected',
      applicationDate: '2023-09-10',
      adminRemarks: 'Does not meet the income criteria for need-based assistance',
      eligibilityScore: 65,
      createdAt: '2023-09-10'
    }
  ];

  constructor(
    private scholarshipService: ScholarshipService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.isLoading = true;
    
    // Simulate API call with mock data
    setTimeout(() => {
      this.applications = this.mockApplications;
      this.filteredApplications = [...this.applications];
      this.calculateStats();
      this.updateStatusFilterCounts();
      this.isLoading = false;
    }, 1000);
  }

  calculateStats(): void {
    this.stats = {
      total: this.applications.length,
      pending: this.applications.filter(app => app.status === 'pending').length,
      underReview: this.applications.filter(app => app.status === 'under-review').length,
      approved: this.applications.filter(app => app.status === 'approved').length,
      rejected: this.applications.filter(app => app.status === 'rejected').length,
      onHold: this.applications.filter(app => app.status === 'on-hold').length
    };
  }

  updateStatusFilterCounts(): void {
    this.statusFilters.forEach(filter => {
      if (filter.value === 'all') {
        filter.count = this.stats.total;
      } else {
        filter.count = this.applications.filter(app => app.status === filter.value).length;
      }
    });
  }

  applyFilters(): void {
    this.filteredApplications = this.applications.filter(app => {
      // Status filter
      if (this.filter.status !== 'all' && app.status !== this.filter.status) {
        return false;
      }

      // Scholarship type filter
      if (this.filter.scholarshipType !== 'all' && app.scholarshipType !== this.filter.scholarshipType) {
        return false;
      }

      // Date range filter
      if (this.filter.dateRange !== 'all') {
        const appDate = new Date(app.applicationDate!);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - appDate.getTime()) / (1000 * 60 * 60 * 24));
        
        switch (this.filter.dateRange) {
          case 'last7days':
            if (daysDiff > 7) return false;
            break;
          case 'last30days':
            if (daysDiff > 30) return false;
            break;
          case 'last90days':
            if (daysDiff > 90) return false;
            break;
          case 'thisYear':
            if (appDate.getFullYear() !== now.getFullYear()) return false;
            break;
        }
      }

      // Search term filter
      if (this.filter.searchTerm) {
        const searchLower = this.filter.searchTerm.toLowerCase();
        return (
          app.applicationId?.toLowerCase().includes(searchLower) ||
          app.scholarshipType.toLowerCase().includes(searchLower) ||
          app.purpose.toLowerCase().includes(searchLower) ||
          app.status?.toLowerCase().includes(searchLower)
        );
      }

      return true;
    });
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.filter = {
      status: 'all',
      scholarshipType: 'all',
      dateRange: 'all',
      searchTerm: ''
    };
    this.applyFilters();
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'pending': 'status-pending',
      'under-review': 'status-under-review',
      'approved': 'status-approved',
      'rejected': 'status-rejected',
      'on-hold': 'status-on-hold'
    };
    return statusClasses[status] || 'status-pending';
  }

  getStatusIcon(status: string): string {
    const statusIcons: { [key: string]: string } = {
      'pending': 'hourglass_empty',
      'under-review': 'rate_review',
      'approved': 'check_circle',
      'rejected': 'cancel',
      'on-hold': 'pause_circle'
    };
    return statusIcons[status] || 'help';
  }

  getTypeIcon(type: string): string {
    const typeIcons: { [key: string]: string } = {
      'merit-based': 'school',
      'need-based': 'monetization_on',
      'sports': 'sports',
      'arts': 'palette',
      'minority': 'groups',
      'other': 'category'
    };
    return typeIcons[type] || 'category';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  viewApplication(application: ScholarshipApplication): void {
    // Implementation for viewing application details
    this.snackBar.open('Opening application details...', 'Close', { duration: 2000 });
  }

  editApplication(application: ScholarshipApplication): void {
    if (application.status === 'pending') {
      // Implementation for editing application
      this.snackBar.open('Opening application for editing...', 'Close', { duration: 2000 });
    } else {
      this.snackBar.open('Application cannot be edited in current status', 'Close', { duration: 3000 });
    }
  }

  withdrawApplication(application: ScholarshipApplication): void {
    if (confirm('Are you sure you want to withdraw this application?')) {
      // Implementation for withdrawing application
      this.snackBar.open('Application withdrawn successfully', 'Close', { duration: 3000 });
    }
  }

  downloadApplication(application: ScholarshipApplication): void {
    // Implementation for downloading application PDF
    this.snackBar.open('Downloading application...', 'Close', { duration: 2000 });
  }

  getEligibilityColor(score: number): string {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  }
} 