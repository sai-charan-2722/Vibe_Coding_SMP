import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../../../core/services/auth.service';
import { ScholarshipService, ScholarshipApplication, ScholarshipStats } from '../../services/scholarship.service';

@Component({
  selector: 'app-student-dashboard',
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.css']
})
export class StudentDashboardComponent implements OnInit {
  currentUser: User | null = null;
  scholarshipStats: ScholarshipStats | null = null;
  recentApplications: ScholarshipApplication[] = [];
  loading = true;
  statsLoading = true;

  constructor(
    private authService: AuthService,
    private scholarshipService: ScholarshipService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadScholarshipStats();
    this.loadRecentApplications();
  }

  loadUserData(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  loadScholarshipStats(): void {
    this.statsLoading = true;
    this.scholarshipService.getScholarshipStats().subscribe({
      next: (response) => {
        this.scholarshipStats = response.data;
        this.statsLoading = false;
      },
      error: (error) => {
        console.error('Error loading scholarship stats:', error);
        this.statsLoading = false;
      }
    });
  }

  loadRecentApplications(): void {
    this.loading = true;
    this.scholarshipService.getMyApplications(1, 5).subscribe({
      next: (response) => {
        this.recentApplications = response.data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading recent applications:', error);
        this.loading = false;
      }
    });
  }

  navigateToApply(): void {
    this.router.navigate(['/student/apply']);
  }

  navigateToApplications(): void {
    this.router.navigate(['/student/applications']);
  }

  navigateToProfile(): void {
    this.router.navigate(['/student/profile']);
  }

  getStatusColor(status: string): string {
    return this.scholarshipService.getStatusColor(status);
  }

  getScholarshipTypeDisplayName(type: string): string {
    return this.scholarshipService.getScholarshipTypeDisplayName(type);
  }

  getWelcomeMessage(): string {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good Morning';
    } else if (hour < 17) {
      return 'Good Afternoon';
    } else {
      return 'Good Evening';
    }
  }

  getApprovalRate(): number {
    if (!this.scholarshipStats || this.scholarshipStats.totalApplications === 0) {
      return 0;
    }
    return (this.scholarshipStats.approved / this.scholarshipStats.totalApplications) * 100;
  }

  hasActiveApplications(): boolean {
    return !!(this.scholarshipStats && 
      (this.scholarshipStats.pending > 0 || this.scholarshipStats.underReview > 0));
  }

  canApplyForScholarship(): boolean {
    // Students can apply if they don't have any pending or under-review applications
    return !this.hasActiveApplications();
  }

  onRefresh(): void {
    this.loadScholarshipStats();
    this.loadRecentApplications();
  }
} 