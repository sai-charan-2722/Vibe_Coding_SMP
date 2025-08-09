import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  template: `
    <span class="status-badge" [ngClass]="getStatusClass()">
      {{ status | titlecase }}
    </span>
  `,
  styles: [`
    .status-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
      display: inline-block;
    }

    .status-pending {
      background-color: #fff3cd;
      color: #856404;
    }

    .status-approved {
      background-color: #d4edda;
      color: #155724;
    }

    .status-rejected {
      background-color: #f8d7da;
      color: #721c24;
    }

    .status-under-review {
      background-color: #d1ecf1;
      color: #0c5460;
    }

    .status-on-hold {
      background-color: #e2e3e5;
      color: #383d41;
    }

    .status-default {
      background-color: #f8f9fa;
      color: #6c757d;
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status: string = '';

  getStatusClass(): string {
    switch (this.status?.toLowerCase()) {
      case 'pending':
        return 'status-pending';
      case 'approved':
        return 'status-approved';
      case 'rejected':
        return 'status-rejected';
      case 'under-review':
        return 'status-under-review';
      case 'on-hold':
        return 'status-on-hold';
      default:
        return 'status-default';
    }
  }
} 