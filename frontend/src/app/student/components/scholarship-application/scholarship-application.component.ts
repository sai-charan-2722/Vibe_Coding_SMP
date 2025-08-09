import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatStepper } from '@angular/material/stepper';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ScholarshipService, ScholarshipApplication } from '../../services/scholarship.service';

interface FileUpload {
  file: File | null;
  preview: string | null;
  uploaded: boolean;
}

interface ApplicationStep {
  label: string;
  completed: boolean;
  valid: boolean;
}

@Component({
  selector: 'app-scholarship-application',
  templateUrl: './scholarship-application.component.html',
  styleUrls: ['./scholarship-application.component.css']
})
export class ScholarshipApplicationComponent implements OnInit {
  @ViewChild('stepper') stepper!: MatStepper;

  basicInfoForm: FormGroup;
  academicDetailsForm: FormGroup;
  financialDetailsForm: FormGroup;
  documentsForm: FormGroup;
  
  isLoading = false;
  currentStep = 0;
  termsAccepted = false;
  
  scholarshipTypes = [
    { value: 'merit-based', label: 'Merit Based', description: 'For students with excellent academic performance' },
    { value: 'need-based', label: 'Need Based', description: 'For students requiring financial assistance' },
    { value: 'sports', label: 'Sports', description: 'For students excelling in sports activities' },
    { value: 'arts', label: 'Arts', description: 'For students with exceptional artistic talents' },
    { value: 'minority', label: 'Minority', description: 'For students from minority communities' },
    { value: 'other', label: 'Other', description: 'Other specific scholarship categories' }
  ];

  bankList = [
    'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank',
    'Punjab National Bank', 'Bank of Baroda', 'Canara Bank', 'Union Bank of India',
    'IndusInd Bank', 'Yes Bank', 'IDFC First Bank', 'Federal Bank', 'Other'
  ];

  documents: { [key: string]: FileUpload } = {
    incomeProof: { file: null, preview: null, uploaded: false },
    academicTranscripts: { file: null, preview: null, uploaded: false },
    identityProof: { file: null, preview: null, uploaded: false },
    bankPassbook: { file: null, preview: null, uploaded: false }
  };

  additionalDocuments: FileUpload[] = [];

  applicationSteps: ApplicationStep[] = [
    { label: 'Basic Information', completed: false, valid: false },
    { label: 'Academic Details', completed: false, valid: false },
    { label: 'Financial Information', completed: false, valid: false },
    { label: 'Documents Upload', completed: false, valid: false },
    { label: 'Review & Submit', completed: false, valid: false }
  ];

  constructor(
    private fb: FormBuilder,
    private scholarshipService: ScholarshipService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    this.basicInfoForm = this.createBasicInfoForm();
    this.academicDetailsForm = this.createAcademicDetailsForm();
    this.financialDetailsForm = this.createFinancialDetailsForm();
    this.documentsForm = this.createDocumentsForm();
  }

  ngOnInit(): void {
    this.updateStepValidation();
  }

  private createBasicInfoForm(): FormGroup {
    return this.fb.group({
      scholarshipType: ['', [Validators.required]],
      amountRequested: ['', [Validators.required, Validators.min(1000), Validators.max(500000)]],
      purpose: ['', [Validators.required, Validators.maxLength(1000)]]
    });
  }

  private createAcademicDetailsForm(): FormGroup {
    return this.fb.group({
      previousYearMarks: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      currentSemesterGPA: ['', [Validators.required, Validators.min(0), Validators.max(10)]],
      extracurricularActivities: ['', [Validators.maxLength(500)]],
      achievements: ['', [Validators.maxLength(500)]]
    });
  }

  private createFinancialDetailsForm(): FormGroup {
    return this.fb.group({
      familyIncome: ['', [Validators.required, Validators.min(0)]],
      fatherOccupation: ['', [Validators.required]],
      motherOccupation: ['', [Validators.required]],
      numberOfDependents: ['', [Validators.required, Validators.min(1)]],
      bankDetails: this.fb.group({
        accountNumber: ['', [Validators.required, Validators.pattern(/^\d{9,18}$/)]],
        bankName: ['', [Validators.required]],
        ifscCode: ['', [Validators.required, Validators.pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/)]],
        accountHolderName: ['', [Validators.required]]
      })
    });
  }

  private createDocumentsForm(): FormGroup {
    return this.fb.group({
      documentsUploaded: [false, [Validators.requiredTrue]]
    });
  }

  updateStepValidation(): void {
    this.applicationSteps[0].valid = this.basicInfoForm.valid;
    this.applicationSteps[1].valid = this.academicDetailsForm.valid;
    this.applicationSteps[2].valid = this.financialDetailsForm.valid;
    this.applicationSteps[3].valid = this.areRequiredDocumentsUploaded();
    this.applicationSteps[4].valid = this.isApplicationComplete();
  }

  onStepChange(event: any): void {
    this.currentStep = event.selectedIndex;
    this.updateStepValidation();
  }

  nextStep(): void {
    if (this.canProceedToNext()) {
      this.markStepCompleted(this.currentStep);
      this.stepper.next();
    }
  }

  previousStep(): void {
    this.stepper.previous();
  }

  canProceedToNext(): boolean {
    switch (this.currentStep) {
      case 0:
        return this.basicInfoForm.valid;
      case 1:
        return this.academicDetailsForm.valid;
      case 2:
        return this.financialDetailsForm.valid;
      case 3:
        return this.areRequiredDocumentsUploaded();
      default:
        return false;
    }
  }

  markStepCompleted(stepIndex: number): void {
    this.applicationSteps[stepIndex].completed = true;
    this.updateStepValidation();
  }

  onFileSelected(event: any, documentType: string): void {
    const file = event.target.files[0];
    if (file) {
      if (this.validateFile(file)) {
        this.documents[documentType].file = file;
        this.documents[documentType].uploaded = true;
        
        // Create preview for images
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            this.documents[documentType].preview = e.target.result;
          };
          reader.readAsDataURL(file);
        }
        
        this.updateStepValidation();
        this.snackBar.open(`${this.getDocumentLabel(documentType)} uploaded successfully`, 'Close', {
          duration: 3000
        });
      }
    }
  }

  addAdditionalDocument(): void {
    this.additionalDocuments.push({
      file: null,
      preview: null,
      uploaded: false
    });
  }

  removeAdditionalDocument(index: number): void {
    this.additionalDocuments.splice(index, 1);
  }

  onAdditionalFileSelected(event: any, index: number): void {
    const file = event.target.files[0];
    if (file && this.validateFile(file)) {
      this.additionalDocuments[index].file = file;
      this.additionalDocuments[index].uploaded = true;
      
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.additionalDocuments[index].preview = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    }
  }

  validateFile(file: File): boolean {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    
    if (file.size > maxSize) {
      this.snackBar.open('File size must be less than 5MB', 'Close', { duration: 3000 });
      return false;
    }
    
    if (!allowedTypes.includes(file.type)) {
      this.snackBar.open('Only PDF, JPEG, PNG files are allowed', 'Close', { duration: 3000 });
      return false;
    }
    
    return true;
  }

  areRequiredDocumentsUploaded(): boolean {
    const requiredDocs = ['incomeProof', 'academicTranscripts', 'identityProof', 'bankPassbook'];
    return requiredDocs.every(doc => this.documents[doc].uploaded);
  }

  isApplicationComplete(): boolean {
    return this.basicInfoForm.valid && 
           this.academicDetailsForm.valid && 
           this.financialDetailsForm.valid && 
           this.areRequiredDocumentsUploaded();
  }

  getDocumentLabel(documentType: string): string {
    const labels: { [key: string]: string } = {
      incomeProof: 'Income Proof',
      academicTranscripts: 'Academic Transcripts',
      identityProof: 'Identity Proof',
      bankPassbook: 'Bank Passbook'
    };
    return labels[documentType] || documentType;
  }

  getDocumentIcon(documentType: string): string {
    const icons: { [key: string]: string } = {
      incomeProof: 'monetization_on',
      academicTranscripts: 'school',
      identityProof: 'badge',
      bankPassbook: 'account_balance'
    };
    return icons[documentType] || 'description';
  }

  removeDocument(documentType: string): void {
    this.documents[documentType] = { file: null, preview: null, uploaded: false };
    this.updateStepValidation();
  }

  getApplicationSummary(): any {
    return {
      basicInfo: this.basicInfoForm.value,
      academicDetails: this.academicDetailsForm.value,
      financialDetails: this.financialDetailsForm.value,
      documentsCount: Object.values(this.documents).filter(doc => doc.uploaded).length + 
                     this.additionalDocuments.filter(doc => doc.uploaded).length
    };
  }

  submitApplication(): void {
    if (!this.isApplicationComplete()) {
      this.snackBar.open('Please complete all required steps', 'Close', { duration: 3000 });
      return;
    }

    this.isLoading = true;

    // Create application data
    const applicationData: ScholarshipApplication = {
      ...this.basicInfoForm.value,
      academicDetails: this.academicDetailsForm.value,
      financialDetails: this.financialDetailsForm.value
    };

    // Create files object
    const files: { [key: string]: File } = {};
    Object.keys(this.documents).forEach(key => {
      if (this.documents[key].file) {
        files[key] = this.documents[key].file!;
      }
    });

    // Add additional documents
    this.additionalDocuments.forEach((doc, index) => {
      if (doc.file) {
        files[`additional_${index}`] = doc.file;
      }
    });

    // Simulate API call
    setTimeout(() => {
      this.isLoading = false;
      this.snackBar.open('Application submitted successfully!', 'Close', {
        duration: 5000,
        panelClass: ['success-snackbar']
      });
      
      // Navigate to applications list
      this.router.navigate(['/student/applications']);
    }, 2000);
  }

  saveDraft(): void {
    this.snackBar.open('Draft saved successfully', 'Close', { duration: 3000 });
  }

  getErrorMessage(fieldName: string, form: FormGroup): string {
    const field = form.get(fieldName);
    if (field?.hasError('required')) {
      return `${fieldName} is required`;
    }
    if (field?.hasError('min')) {
      return `Minimum value is ${field.errors?.['min'].min}`;
    }
    if (field?.hasError('max')) {
      return `Maximum value is ${field.errors?.['max'].max}`;
    }
    if (field?.hasError('maxlength')) {
      return `Maximum length is ${field.errors?.['maxlength'].requiredLength} characters`;
    }
    if (field?.hasError('pattern')) {
      return `Invalid format`;
    }
    return '';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  getStepIcon(index: number): string {
    const icons = ['info', 'school', 'account_balance', 'upload_file', 'check_circle'];
    return icons[index] || 'circle';
  }

  getCompletionPercentage(): number {
    const completedSteps = this.applicationSteps.filter(step => step.completed).length;
    return Math.round((completedSteps / this.applicationSteps.length) * 100);
  }
} 