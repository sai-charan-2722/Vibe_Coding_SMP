import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../../../core/services/auth.service';
import { AdminService, AdminStats } from '../../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  currentUser: User | null = null;
  adminStats: AdminStats | null = null;
  recentActivity: any = null;
  loading = true;
  statsLoading = true;

  constructor(
    private authService: AuthService,
    private adminService: AdminService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadStatistics();
    this.loadRecentActivity();
  }

  loadUserData(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  loadStatistics(): void {
    this.statsLoading = true;
    this.adminService.getStatistics().subscribe({
      next: (response) => {
        this.adminStats = response.data;
        this.statsLoading = false;
      },
      error: (error) => {
        console.error('Error loading statistics:', error);
        this.statsLoading = false;
      }
    });
  }

  loadRecentActivity(): void {
    this.loading = true;
    this.adminService.getRecentActivity(10).subscribe({
      next: (response) => {
        this.recentActivity = response.data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading recent activity:', error);
        this.loading = false;
      }
    });
  }

  navigateToApplications(): void {
    this.router.navigate(['/admin/applications']);
  }

  navigateToStudents(): void {
    this.router.navigate(['/admin/students']);
  }

  navigateToReports(): void {
    this.router.navigate(['/admin/reports']);
  }

  getStatusDisplayName(status: string): string {
    return this.adminService.getStatusDisplayName(status);
  }

  getScholarshipTypeDisplayName(type: string): string {
    return this.adminService.getScholarshipTypeDisplayName(type);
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

  onRefresh(): void {
    this.loadStatistics();
    this.loadRecentActivity();
  }
} 