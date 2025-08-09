const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema({
  applicationId: {
    type: String,
    unique: true,
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  scholarshipType: {
    type: String,
    required: true,
    enum: ['merit-based', 'need-based', 'sports', 'arts', 'minority', 'other']
  },
  amountRequested: {
    type: Number,
    required: true,
    min: [1000, 'Minimum scholarship amount is ₹1000'],
    max: [500000, 'Maximum scholarship amount is ₹500000']
  },
  purpose: {
    type: String,
    required: true,
    maxlength: [1000, 'Purpose cannot exceed 1000 characters']
  },
  academicDetails: {
    previousYearMarks: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    currentSemesterGPA: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },
    extracurricularActivities: {
      type: String,
      maxlength: [500, 'Extracurricular activities description cannot exceed 500 characters']
    },
    achievements: {
      type: String,
      maxlength: [500, 'Achievements description cannot exceed 500 characters']
    }
  },
  financialDetails: {
    familyIncome: {
      type: Number,
      required: true,
      min: 0
    },
    fatherOccupation: {
      type: String,
      required: true
    },
    motherOccupation: {
      type: String,
      required: true
    },
    numberOfDependents: {
      type: Number,
      required: true,
      min: 1
    },
    bankDetails: {
      accountNumber: String,
      bankName: String,
      ifscCode: String,
      accountHolderName: String
    }
  },
  documents: {
    incomeProof: {
      type: String,
      required: true
    },
    academicTranscripts: {
      type: String,
      required: true
    },
    identityProof: {
      type: String,
      required: true
    },
    bankPassbook: {
      type: String,
      required: true
    },
    additionalDocuments: [{
      name: String,
      file: String
    }]
  },
  status: {
    type: String,
    enum: ['pending', 'under-review', 'approved', 'rejected', 'on-hold'],
    default: 'pending'
  },
  adminRemarks: {
    type: String,
    maxlength: [1000, 'Admin remarks cannot exceed 1000 characters']
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  approvedAmount: {
    type: Number,
    min: 0
  },
  disbursementDate: {
    type: Date
  },
  applicationDate: {
    type: Date,
    default: Date.now
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
scholarshipSchema.index({ student: 1 });
scholarshipSchema.index({ status: 1 });
scholarshipSchema.index({ applicationDate: -1 });
scholarshipSchema.index({ scholarshipType: 1 });
scholarshipSchema.index({ applicationId: 1 });

// Generate application ID
scholarshipSchema.pre('save', async function(next) {
  if (!this.applicationId) {
    const currentYear = new Date().getFullYear();
    const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
    const count = await this.constructor.countDocuments();
    this.applicationId = `SCH${currentYear}${currentMonth}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Method to calculate eligibility score
scholarshipSchema.methods.calculateEligibilityScore = function() {
  let score = 0;
  
  // Academic performance (40% weightage)
  const gpaScore = (this.academicDetails.currentSemesterGPA / 10) * 40;
  const marksScore = (this.academicDetails.previousYearMarks / 100) * 40;
  score += (gpaScore + marksScore) / 2;
  
  // Financial need (40% weightage)
  const incomeThreshold = 300000; // ₹3 lakhs
  if (this.financialDetails.familyIncome <= incomeThreshold) {
    score += 40;
  } else if (this.financialDetails.familyIncome <= incomeThreshold * 2) {
    score += 20;
  }
  
  // Dependents factor (10% weightage)
  if (this.financialDetails.numberOfDependents >= 4) {
    score += 10;
  } else if (this.financialDetails.numberOfDependents >= 2) {
    score += 5;
  }
  
  // Activities and achievements (10% weightage)
  if (this.academicDetails.achievements && this.academicDetails.achievements.length > 50) {
    score += 5;
  }
  if (this.academicDetails.extracurricularActivities && this.academicDetails.extracurricularActivities.length > 50) {
    score += 5;
  }
  
  return Math.round(score);
};

// Method to update status with timestamp
scholarshipSchema.methods.updateStatus = function(newStatus, adminId, remarks) {
  this.status = newStatus;
  this.reviewedBy = adminId;
  this.reviewedAt = new Date();
  if (remarks) {
    this.adminRemarks = remarks;
  }
};

module.exports = mongoose.model('Scholarship', scholarshipSchema); 