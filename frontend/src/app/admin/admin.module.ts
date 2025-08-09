import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';

import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { ApplicationManagementComponent } from './components/application-management/application-management.component';
import { StudentsManagementComponent } from './components/students-management/students-management.component';
import { ReportsComponent } from './components/reports/reports.component';
import { AdminProfileComponent } from './components/admin-profile/admin-profile.component';

import { AdminService } from './services/admin.service';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    component: AdminDashboardComponent
  },
  {
    path: 'applications',
    component: ApplicationManagementComponent
  },
  {
    path: 'students',
    component: StudentsManagementComponent
  },
  {
    path: 'reports',
    component: ReportsComponent
  },
  {
    path: 'profile',
    component: AdminProfileComponent
  }
];

@NgModule({
  declarations: [
    AdminDashboardComponent,
    ApplicationManagementComponent,
    StudentsManagementComponent,
    ReportsComponent,
    AdminProfileComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes)
  ],
  providers: [
    AdminService
  ]
})
export class AdminModule { } 