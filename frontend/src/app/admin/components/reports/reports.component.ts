import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, AdminStats } from '../../services/admin.service';

interface ReportFilter {
  dateRange: string;
  reportType: string;
  scholarshipType: string;
  institution: string;
  customStartDate?: Date;
  customEndDate?: Date;
}

interface ReportData {
  overview: {
    totalApplications: number;
    totalApproved: number;
    totalRejected: number;
    totalAmount: number;
    approvalRate: number;
    avgProcessingTime: number;
  };
  byMonth: MonthlyData[];
  byType: TypeData[];
  byInstitution: InstitutionData[];
  byStatus: StatusData[];
  topPerformers: StudentPerformance[];
  financialSummary: FinancialSummary;
  trends: TrendData[];
}

interface MonthlyData {
  month: string;
  applications: number;
  approved: number;
  rejected: number;
  amount: number;
}

interface TypeData {
  type: string;
  count: number;
  percentage: number;
  amount: number;
  avgAmount: number;
}

interface InstitutionData {
  institution: string;
  applications: number;
  approved: number;
  students: number;
  successRate: number;
  totalAmount: number;
}

interface StatusData {
  status: string;
  count: number;
  percentage: number;
}

interface StudentPerformance {
  name: string;
  studentId: string;
  institution: string;
  gpa: number;
  applications: number;
  approved: number;
  totalAmount: number;
}

interface FinancialSummary {
  totalRequested: number;
  totalApproved: number;
  totalDisbursed: number;
  avgRequestAmount: number;
  avgApprovedAmount: number;
  budgetUtilization: number;
}

interface TrendData {
  period: string;
  applications: number;
  approvals: number;
  avgGpa: number;
  avgIncome: number;
}

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  filterForm: FormGroup;
  isLoading = false;
  selectedReport = 'overview';
  reportData: ReportData;

  reportTypes = [
    { value: 'overview', label: 'Overview Report' },
    { value: 'financial', label: 'Financial Report' },
    { value: 'performance', label: 'Performance Report' },
    { value: 'institutional', label: 'Institutional Report' },
    { value: 'trends', label: 'Trend Analysis' },
    { value: 'demographic', label: 'Demographic Report' }
  ];

  dateRanges = [
    { value: 'this-month', label: 'This Month' },
    { value: 'last-month', label: 'Last Month' },
    { value: 'this-quarter', label: 'This Quarter' },
    { value: 'last-quarter', label: 'Last Quarter' },
    { value: 'this-year', label: 'This Year' },
    { value: 'last-year', label: 'Last Year' },
    { value: 'all-time', label: 'All Time' },
    { value: 'custom', label: 'Custom Range' }
  ];

  scholarshipTypes = [
    { value: '', label: 'All Types' },
    { value: 'merit-based', label: 'Merit Based' },
    { value: 'need-based', label: 'Need Based' },
    { value: 'sports', label: 'Sports' },
    { value: 'arts', label: 'Arts & Culture' },
    { value: 'minority', label: 'Minority' },
    { value: 'other', label: 'Other' }
  ];

  institutions = [
    { value: '', label: 'All Institutions' },
    { value: 'IIT Delhi', label: 'IIT Delhi' },
    { value: 'DU', label: 'Delhi University' },
    { value: 'JNU', label: 'Jawaharlal Nehru University' },
    { value: 'AIIMS', label: 'AIIMS Delhi' },
    { value: 'DTU', label: 'Delhi Technological University' }
  ];

  // Mock data for demonstration
  mockReportData: ReportData = {
    overview: {
      totalApplications: 1547,
      totalApproved: 892,
      totalRejected: 234,
      totalAmount: 12450000,
      approvalRate: 57.7,
      avgProcessingTime: 12.5
    },
    byMonth: [
      { month: 'Jan 2024', applications: 145, approved: 89, rejected: 23, amount: 1250000 },
      { month: 'Feb 2024', applications: 132, approved: 78, rejected: 19, amount: 1100000 },
      { month: 'Mar 2024', applications: 156, approved: 95, rejected: 28, amount: 1350000 },
      { month: 'Apr 2024', applications: 189, approved: 112, rejected: 31, amount: 1580000 },
      { month: 'May 2024', applications: 178, approved: 102, rejected: 25, amount: 1420000 },
      { month: 'Jun 2024', applications: 195, approved: 118, rejected: 29, amount: 1680000 }
    ],
    byType: [
      { type: 'Merit Based', count: 567, percentage: 36.7, amount: 5200000, avgAmount: 9171 },
      { type: 'Need Based', count: 489, percentage: 31.6, amount: 4100000, avgAmount: 8384 },
      { type: 'Sports', count: 234, percentage: 15.1, amount: 1800000, avgAmount: 7692 },
      { type: 'Arts & Culture', count: 156, percentage: 10.1, amount: 950000, avgAmount: 6089 },
      { type: 'Minority', count: 78, percentage: 5.0, amount: 320000, avgAmount: 4103 },
      { type: 'Other', count: 23, percentage: 1.5, amount: 80000, avgAmount: 3478 }
    ],
    byInstitution: [
      { institution: 'IIT Delhi', applications: 345, approved: 234, students: 1250, successRate: 67.8, totalAmount: 3200000 },
      { institution: 'DU', applications: 298, approved: 178, students: 2100, successRate: 59.7, totalAmount: 2450000 },
      { institution: 'JNU', applications: 189, approved: 125, students: 980, successRate: 66.1, totalAmount: 1680000 },
      { institution: 'AIIMS', applications: 156, approved: 112, students: 450, successRate: 71.8, totalAmount: 1890000 },
      { institution: 'DTU', applications: 234, approved: 145, students: 1680, successRate: 62.0, totalAmount: 1980000 }
    ],
    byStatus: [
      { status: 'Approved', count: 892, percentage: 57.7 },
      { status: 'Pending', count: 421, percentage: 27.2 },
      { status: 'Rejected', count: 234, percentage: 15.1 }
    ],
    topPerformers: [
      { name: 'Rajesh Kumar', studentId: 'STU20240001', institution: 'IIT Delhi', gpa: 9.2, applications: 3, approved: 3, totalAmount: 150000 },
      { name: 'Priya Sharma', studentId: 'STU20240002', institution: 'DU', gpa: 9.0, applications: 2, approved: 2, totalAmount: 120000 },
      { name: 'Amit Singh', studentId: 'STU20240003', institution: 'JNU', gpa: 8.8, applications: 2, approved: 2, totalAmount: 100000 },
      { name: 'Anjali Patel', studentId: 'STU20240004', institution: 'DTU', gpa: 8.7, applications: 2, approved: 1, totalAmount: 80000 },
      { name: 'Vikram Joshi', studentId: 'STU20240005', institution: 'AIIMS', gpa: 8.9, applications: 1, approved: 1, totalAmount: 75000 }
    ],
    financialSummary: {
      totalRequested: 18750000,
      totalApproved: 12450000,
      totalDisbursed: 10200000,
      avgRequestAmount: 12123,
      avgApprovedAmount: 13951,
      budgetUtilization: 68.2
    },
    trends: [
      { period: 'Q1 2024', applications: 433, approvals: 262, avgGpa: 7.8, avgIncome: 285000 },
      { period: 'Q2 2024', applications: 562, approvals: 332, avgGpa: 8.1, avgIncome: 278000 },
      { period: 'Q3 2024', applications: 389, approvals: 198, avgGpa: 7.9, avgIncome: 292000 },
      { period: 'Q4 2024', applications: 163, approvals: 100, avgGpa: 8.0, avgIncome: 275000 }
    ]
  };

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.createFilterForm();
    this.reportData = this.mockReportData;
  }

  ngOnInit() {
    this.loadReportData();
    this.setupFilters();
  }

  createFilterForm(): FormGroup {
    return this.fb.group({
      dateRange: ['this-month'],
      reportType: ['overview'],
      scholarshipType: [''],
      institution: [''],
      customStartDate: [null],
      customEndDate: [null]
    });
  }

  setupFilters() {
    this.filterForm.valueChanges.subscribe(() => {
      this.loadReportData();
    });
  }

  loadReportData() {
    this.isLoading = true;
    
    // Using mock data for demonstration
    setTimeout(() => {
      this.reportData = { ...this.mockReportData };
      this.isLoading = false;
    }, 1000);

    // Real API call (commented out)
    // const filters = this.filterForm.value;
    // this.adminService.getReportData(filters).subscribe({
    //   next: (response) => {
    //     this.reportData = response.data;
    //     this.isLoading = false;
    //   },
    //   error: (error) => {
    //     this.snackBar.open('Failed to load report data', 'Close', { duration: 3000 });
    //     this.isLoading = false;
    //   }
    // });
  }

  selectReport(reportType: string) {
    this.selectedReport = reportType;
    this.filterForm.patchValue({ reportType });
  }

  exportReport(format: string) {
    this.isLoading = true;
    
    setTimeout(() => {
      this.snackBar.open(`Report exported as ${format.toUpperCase()}`, 'Close', { duration: 3000 });
      this.isLoading = false;
    }, 1500);
    
    console.log(`Exporting report as ${format}`, {
      reportType: this.selectedReport,
      filters: this.filterForm.value,
      data: this.reportData
    });
  }

  printReport() {
    window.print();
  }

  scheduleReport() {
    this.snackBar.open('Report scheduling functionality will be implemented', 'Close', { duration: 3000 });
  }

  // Utility methods
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
  }

  getStatusColor(status: string): string {
    const colors: {[key: string]: string} = {
      'Approved': '#4caf50',
      'Pending': '#ff9800',
      'Rejected': '#f44336',
      'Under Review': '#2196f3',
      'On Hold': '#9e9e9e'
    };
    return colors[status] || '#9e9e9e';
  }

  getTypeColor(type: string): string {
    const colors: {[key: string]: string} = {
      'Merit Based': '#2196f3',
      'Need Based': '#4caf50',
      'Sports': '#ff9800',
      'Arts & Culture': '#9c27b0',
      'Minority': '#f44336',
      'Other': '#607d8b'
    };
    return colors[type] || '#9e9e9e';
  }

  getPerformanceClass(value: number, metric: string): string {
    if (metric === 'gpa') {
      if (value >= 9) return 'performance-excellent';
      if (value >= 8) return 'performance-good';
      if (value >= 7) return 'performance-average';
      return 'performance-poor';
    } else if (metric === 'approval-rate') {
      if (value >= 70) return 'performance-excellent';
      if (value >= 60) return 'performance-good';
      if (value >= 50) return 'performance-average';
      return 'performance-poor';
    }
    return '';
  }

  getTrendDirection(current: number, previous: number): string {
    if (current > previous) return 'trending_up';
    if (current < previous) return 'trending_down';
    return 'trending_flat';
  }

  getTrendClass(current: number, previous: number): string {
    if (current > previous) return 'trend-up';
    if (current < previous) return 'trend-down';
    return 'trend-neutral';
  }

  calculateGrowth(current: number, previous: number): number {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  }

  isCustomDateRange(): boolean {
    return this.filterForm.get('dateRange')?.value === 'custom';
  }
} 