import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';

import { StudentDashboardComponent } from './components/student-dashboard/student-dashboard.component';
import { ScholarshipApplicationComponent } from './components/scholarship-application/scholarship-application.component';
import { ApplicationListComponent } from './components/application-list/application-list.component';
import { StudentProfileComponent } from './components/student-profile/student-profile.component';

import { ScholarshipService } from './services/scholarship.service';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    component: StudentDashboardComponent
  },
  {
    path: 'apply',
    component: ScholarshipApplicationComponent
  },
  {
    path: 'applications',
    component: ApplicationListComponent
  },
  {
    path: 'profile',
    component: StudentProfileComponent
  }
];

@NgModule({
  declarations: [
    StudentDashboardComponent,
    ScholarshipApplicationComponent,
    ApplicationListComponent,
    StudentProfileComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes)
  ],
  providers: [
    ScholarshipService
  ]
})
export class StudentModule { } 