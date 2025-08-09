import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statusColor'
})
export class StatusColorPipe implements PipeTransform {

  transform(status: string): string {
    switch (status?.toLowerCase()) {
      case 'pending':
        return '#856404';
      case 'approved':
        return '#155724';
      case 'rejected':
        return '#721c24';
      case 'under-review':
        return '#0c5460';
      case 'on-hold':
        return '#383d41';
      default:
        return '#6c757d';
    }
  }
} 