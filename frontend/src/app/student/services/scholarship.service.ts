import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ScholarshipApplication {
  _id?: string;
  applicationId?: string;
  scholarshipType: string;
  amountRequested: number;
  purpose: string;
  academicDetails: {
    previousYearMarks: number;
    currentSemesterGPA: number;
    extracurricularActivities?: string;
    achievements?: string;
  };
  financialDetails: {
    familyIncome: number;
    fatherOccupation: string;
    motherOccupation: string;
    numberOfDependents: number;
    bankDetails?: {
      accountNumber: string;
      bankName: string;
      ifscCode: string;
      accountHolderName: string;
    };
  };
  documents?: {
    incomeProof?: string;
    academicTranscripts?: string;
    identityProof?: string;
    bankPassbook?: string;
    additionalDocuments?: any[];
  };
  status?: string;
  adminRemarks?: string;
  applicationDate?: string;
  eligibilityScore?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ScholarshipStats {
  totalApplications: number;
  pending: number;
  underReview: number;
  approved: number;
  rejected: number;
  totalAmountRequested: number;
  totalAmountApproved: number;
}

@Injectable({
  providedIn: 'root'
})
export class ScholarshipService {
  private readonly API_URL = environment.apiUrl || 'http://localhost:5000/api';

  constructor(private http: HttpClient) { }

  /**
   * Submit a new scholarship application
   */
  submitApplication(applicationData: FormData): Observable<{success: boolean, data: ScholarshipApplication, message: string}> {
    return this.http.post<{success: boolean, data: ScholarshipApplication, message: string}>(
      `${this.API_URL}/scholarship/apply`, 
      applicationData
    );
  }

  /**
   * Get all applications for the current student
   */
  getMyApplications(page: number = 1, limit: number = 10): Observable<{success: boolean, data: ScholarshipApplication[], pagination: any}> {
    return this.http.get<{success: boolean, data: ScholarshipApplication[], pagination: any}>(
      `${this.API_URL}/scholarship/my-applications?page=${page}&limit=${limit}`
    );
  }

  /**
   * Get a specific application by ID
   */
  getApplication(id: string): Observable<{success: boolean, data: ScholarshipApplication}> {
    return this.http.get<{success: boolean, data: ScholarshipApplication}>(
      `${this.API_URL}/scholarship/application/${id}`
    );
  }

  /**
   * Update an existing application (only if pending)
   */
  updateApplication(id: string, applicationData: FormData): Observable<{success: boolean, data: ScholarshipApplication, message: string}> {
    return this.http.put<{success: boolean, data: ScholarshipApplication, message: string}>(
      `${this.API_URL}/scholarship/application/${id}`, 
      applicationData
    );
  }

  /**
   * Withdraw/delete an application
   */
  withdrawApplication(id: string): Observable<{success: boolean, message: string}> {
    return this.http.delete<{success: boolean, message: string}>(
      `${this.API_URL}/scholarship/application/${id}`
    );
  }

  /**
   * Get scholarship statistics for the student
   */
  getScholarshipStats(): Observable<{success: boolean, data: ScholarshipStats}> {
    return this.http.get<{success: boolean, data: ScholarshipStats}>(
      `${this.API_URL}/scholarship/stats`
    );
  }

  /**
   * Create FormData for scholarship application
   */
  createApplicationFormData(applicationData: any, files: {[key: string]: File}): FormData {
    const formData = new FormData();
    
    // Add basic application data
    formData.append('scholarshipType', applicationData.scholarshipType);
    formData.append('amountRequested', applicationData.amountRequested.toString());
    formData.append('purpose', applicationData.purpose);
    
    // Add academic details as JSON string
    formData.append('academicDetails', JSON.stringify(applicationData.academicDetails));
    
    // Add financial details as JSON string
    formData.append('financialDetails', JSON.stringify(applicationData.financialDetails));
    
    // Add files
    Object.keys(files).forEach(key => {
      if (files[key]) {
        formData.append(key, files[key]);
      }
    });
    
    return formData;
  }

  /**
   * Get scholarship types
   */
  getScholarshipTypes(): string[] {
    return [
      'merit-based',
      'need-based',
      'sports',
      'arts',
      'minority',
      'other'
    ];
  }

  /**
   * Get scholarship type display names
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