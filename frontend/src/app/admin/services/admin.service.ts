import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminStats {
  overall: {
    totalApplications: number;
    pendingApplications: number;
    underReviewApplications: number;
    approvedApplications: number;
    rejectedApplications: number;
    approvalRate: string;
  };
  amounts: {
    totalRequested: number;
    totalApproved: number;
    avgRequested: number;
    avgApproved: number;
  };
  byType: Array<{
    _id: string;
    count: number;
    totalAmount: number;
  }>;
  byMonth: Array<{
    _id: { year: number; month: number };
    count: number;
    approved: number;
  }>;
  topInstitutions: Array<{
    _id: string;
    count: number;
    approvedCount: number;
  }>;
}

export interface Student {
  _id: string;
  name: string;
  email: string;
  studentId: string;
  institution: string;
  course: string;
  year: number;
  phone: string;
  gpa: number;
  familyIncome: number;
  applicationCount?: number;
  approvedCount?: number;
  createdAt: string;
}

export interface ScholarshipApplicationAdmin {
  _id: string;
  applicationId: string;
  student: {
    _id: string;
    name: string;
    email: string;
    studentId: string;
    institution: string;
    course: string;
    year: number;
    phone: string;
  };
  scholarshipType: string;
  amountRequested: number;
  purpose: string;
  academicDetails: any;
  financialDetails: any;
  documents: any;
  status: string;
  adminRemarks?: string;
  reviewedBy?: {
    _id: string;
    name: string;
    email: string;
  };
  reviewedAt?: string;
  approvedAmount?: number;
  disbursementDate?: string;
  applicationDate: string;
  priority: string;
  eligibilityScore?: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly API_URL = environment.apiUrl || 'http://localhost:5000/api';

  constructor(private http: HttpClient) { }

  /**
   * Get all scholarship applications with filters
   */
  getApplications(
    page: number = 1, 
    limit: number = 10, 
    filters?: {
      status?: string;
      scholarshipType?: string;
      search?: string;
      sortBy?: string;
      sortOrder?: string;
    }
  ): Observable<{success: boolean, data: ScholarshipApplicationAdmin[], pagination: any}> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (filters) {
      if (filters.status) params = params.set('status', filters.status);
      if (filters.scholarshipType) params = params.set('scholarshipType', filters.scholarshipType);
      if (filters.search) params = params.set('search', filters.search);
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder);
    }

    return this.http.get<{success: boolean, data: ScholarshipApplicationAdmin[], pagination: any}>(
      `${this.API_URL}/admin/applications`, { params }
    );
  }

  /**
   * Get a specific application by ID
   */
  getApplication(id: string): Observable<{success: boolean, data: ScholarshipApplicationAdmin}> {
    return this.http.get<{success: boolean, data: ScholarshipApplicationAdmin}>(
      `${this.API_URL}/admin/application/${id}`
    );
  }

  /**
   * Update application status
   */
  updateApplicationStatus(
    id: string, 
    status: string, 
    adminRemarks?: string, 
    approvedAmount?: number
  ): Observable<{success: boolean, data: ScholarshipApplicationAdmin, message: string}> {
    const body: any = { status };
    if (adminRemarks) body.adminRemarks = adminRemarks;
    if (approvedAmount) body.approvedAmount = approvedAmount;

    return this.http.put<{success: boolean, data: ScholarshipApplicationAdmin, message: string}>(
      `${this.API_URL}/admin/application/${id}/status`, 
      body
    );
  }

  /**
   * Bulk update applications
   */
  bulkUpdateApplications(
    applicationIds: string[], 
    status: string, 
    adminRemarks?: string
  ): Observable<{success: boolean, data: any, message: string}> {
    const body: any = { applicationIds, status };
    if (adminRemarks) body.adminRemarks = adminRemarks;

    return this.http.put<{success: boolean, data: any, message: string}>(
      `${this.API_URL}/admin/applications/bulk-update`, 
      body
    );
  }

  /**
   * Get system statistics
   */
  getStatistics(): Observable<{success: boolean, data: AdminStats}> {
    return this.http.get<{success: boolean, data: AdminStats}>(
      `${this.API_URL}/admin/statistics`
    );
  }

  /**
   * Get recent activity
   */
  getRecentActivity(limit: number = 20): Observable<{success: boolean, data: any}> {
    return this.http.get<{success: boolean, data: any}>(
      `${this.API_URL}/admin/recent-activity?limit=${limit}`
    );
  }

  /**
   * Get all students
   */
  getStudents(
    page: number = 1, 
    limit: number = 10, 
    filters?: {
      search?: string;
      institution?: string;
      sortBy?: string;
      sortOrder?: string;
    }
  ): Observable<{success: boolean, data: Student[], pagination: any}> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (filters) {
      if (filters.search) params = params.set('search', filters.search);
      if (filters.institution) params = params.set('institution', filters.institution);
      if (filters.sortBy) params = params.set('sortBy', filters.sortBy);
      if (filters.sortOrder) params = params.set('sortOrder', filters.sortOrder);
    }

    return this.http.get<{success: boolean, data: Student[], pagination: any}>(
      `${this.API_URL}/admin/students`, { params }
    );
  }

  /**
   * Get student details with applications
   */
  getStudentDetails(id: string): Observable<{success: boolean, data: {student: Student, applications: ScholarshipApplicationAdmin[]}}> {
    return this.http.get<{success: boolean, data: {student: Student, applications: ScholarshipApplicationAdmin[]}}>(
      `${this.API_URL}/admin/student/${id}`
    );
  }

  /**
   * Get application statuses
   */
  getApplicationStatuses(): string[] {
    return ['pending', 'under-review', 'approved', 'rejected', 'on-hold'];
  }

  /**
   * Get scholarship types
   */
  getScholarshipTypes(): string[] {
    return ['merit-based', 'need-based', 'sports', 'arts', 'minority', 'other'];
  }

  /**
   * Get status display name
   */
  getStatusDisplayName(status: string): string {
    const displayNames: {[key: string]: string} = {
      'pending': 'Pending',
      'under-review': 'Under Review',
      'approved': 'Approved',
      'rejected': 'Rejected',
      'on-hold': 'On Hold'
    };
    return displayNames[status] || status;
  }

  /**
   * Get scholarship type display name
   */
  getScholarshipTypeDisplayName(type: string): string {
    const displayNames: {[key: string]: string} = {
      'merit-based': 'Merit Based',
      'need-based': 'Need Based',
      'sports': 'Sports',
      'arts': 'Arts & Culture',
      'minority': 'Minority',
      'other': 'Other'
    };
    return displayNames[type] || type;
  }

  /**
   * Get status color
   */
  getStatusColor(status: string): string {
    const colors: {[key: string]: string} = {
      'pending': '#ff9800',
      'under-review': '#2196f3',
      'approved': '#4caf50',
      'rejected': '#f44336',
      'on-hold': '#9e9e9e'
    };
    return colors[status] || '#9e9e9e';
  }
} 