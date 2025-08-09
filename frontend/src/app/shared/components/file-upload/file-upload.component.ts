import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-file-upload',
  template: `
    <div class="file-upload-container">
      <mat-form-field appearance="outline" class="w-100">
        <mat-label>{{ label }}</mat-label>
        <input matInput 
               [value]="selectedFile?.name || ''"
               readonly
               [placeholder]="placeholder"
               [required]="required">
        <button mat-icon-button 
                matSuffix 
                type="button"
                (click)="fileInput.click()">
          <mat-icon>attach_file</mat-icon>
        </button>
        <mat-error *ngIf="errorMessage">{{ errorMessage }}</mat-error>
      </mat-form-field>

      <input #fileInput
             type="file"
             [accept]="accept"
             (change)="onFileSelected($event)"
             style="display: none;">

      <div *ngIf="selectedFile" class="file-info">
        <div class="file-details">
          <mat-icon>description</mat-icon>
          <span class="file-name">{{ selectedFile.name }}</span>
          <span class="file-size">({{ formatFileSize(selectedFile.size) }})</span>
          <button mat-icon-button 
                  color="warn" 
                  (click)="removeFile()"
                  type="button">
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </div>

      <div *ngIf="showHint" class="upload-hint">
        <small>{{ hint }}</small>
      </div>
    </div>
  `,
  styles: [`
    .file-upload-container {
      width: 100%;
    }

    .file-info {
      margin-top: 8px;
      padding: 8px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }

    .file-details {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .file-name {
      flex: 1;
      font-weight: 500;
    }

    .file-size {
      font-size: 12px;
      color: #666;
    }

    .upload-hint {
      margin-top: 4px;
      color: #666;
      font-size: 12px;
    }

    .w-100 {
      width: 100%;
    }
  `]
})
export class FileUploadComponent {
  @Input() label: string = 'Upload File';
  @Input() placeholder: string = 'No file selected';
  @Input() accept: string = '.pdf,.jpg,.jpeg,.png,.doc,.docx';
  @Input() required: boolean = false;
  @Input() maxSize: number = 10 * 1024 * 1024; // 10MB default
  @Input() hint: string = 'Supported formats: PDF, JPG, PNG, DOC, DOCX. Max size: 10MB';
  @Input() showHint: boolean = true;

  @Output() fileSelected = new EventEmitter<File>();
  @Output() fileRemoved = new EventEmitter<void>();

  selectedFile: File | null = null;
  errorMessage: string = '';

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    
    if (!file) {
      return;
    }

    // Validate file size
    if (file.size > this.maxSize) {
      this.errorMessage = `File size must be less than ${this.formatFileSize(this.maxSize)}`;
      return;
    }

    // Validate file type
    const allowedTypes = this.accept.split(',').map(type => type.trim());
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
      this.errorMessage = `Invalid file type. Allowed types: ${this.accept}`;
      return;
    }

    this.errorMessage = '';
    this.selectedFile = file;
    this.fileSelected.emit(file);
  }

  removeFile(): void {
    this.selectedFile = null;
    this.errorMessage = '';
    this.fileRemoved.emit();
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
} 