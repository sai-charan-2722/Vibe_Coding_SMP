const express = require('express');
const Scholarship = require('../models/Scholarship');
const User = require('../models/User');
const { protect, isStudent } = require('../middleware/auth');
const { scholarshipUpload, handleMulterError, validateRequiredDocuments } = require('../utils/fileUpload');

const router = express.Router();

// @desc    Create new scholarship application
// @route   POST /api/scholarship/apply
// @access  Private (Students only)
router.post('/apply', protect, isStudent, scholarshipUpload, handleMulterError, async (req, res) => {
  try {
    const {
      scholarshipType,
      amountRequested,
      purpose,
      academicDetails,
      financialDetails
    } = req.body;

    // Parse JSON strings if needed
    const parsedAcademicDetails = typeof academicDetails === 'string' 
      ? JSON.parse(academicDetails) 
      : academicDetails;
    
    const parsedFinancialDetails = typeof financialDetails === 'string' 
      ? JSON.parse(financialDetails) 
      : financialDetails;

    // Validate required documents
    const documentValidation = validateRequiredDocuments(req.files);
    if (!documentValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: `Missing required documents: ${documentValidation.missingFields.join(', ')}`
      });
    }

    // Process uploaded files
    const documents = {
      incomeProof: req.files.incomeProof[0].path,
      academicTranscripts: req.files.academicTranscripts[0].path,
      identityProof: req.files.identityProof[0].path,
      bankPassbook: req.files.bankPassbook[0].path,
      additionalDocuments: []
    };

    // Process additional documents if any
    if (req.files.additionalDocuments) {
      documents.additionalDocuments = req.files.additionalDocuments.map(file => ({
        name: file.originalname,
        file: file.path
      }));
    }

    // Check if student already has a pending application
    const existingApplication = await Scholarship.findOne({
      student: req.user.id,
      status: { $in: ['pending', 'under-review'] }
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending scholarship application. Please wait for it to be processed.'
      });
    }

    // Create scholarship application
    const scholarshipData = {
      student: req.user.id,
      scholarshipType,
      amountRequested,
      purpose,
      academicDetails: parsedAcademicDetails,
      financialDetails: parsedFinancialDetails,
      documents
    };

    const scholarship = await Scholarship.create(scholarshipData);

    // Populate student details
    await scholarship.populate('student', 'name email studentId institution');

    res.status(201).json({
      success: true,
      message: 'Scholarship application submitted successfully',
      data: scholarship
    });
  } catch (error) {
    console.error('Scholarship application error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages[0] || 'Validation error'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during scholarship application'
    });
  }
});

// @desc    Get all scholarship applications for logged in student
// @route   GET /api/scholarship/my-applications
// @access  Private (Students only)
router.get('/my-applications', protect, isStudent, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;

    const total = await Scholarship.countDocuments({ student: req.user.id });
    
    const applications = await Scholarship.find({ student: req.user.id })
      .populate('student', 'name email studentId')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex);

    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalApplications: total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      data: applications,
      pagination
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get single scholarship application by ID
// @route   GET /api/scholarship/application/:id
// @access  Private (Students only - own applications)
router.get('/application/:id', protect, isStudent, async (req, res) => {
  try {
    const application = await Scholarship.findOne({
      _id: req.params.id,
      student: req.user.id
    })
    .populate('student', 'name email studentId institution course year')
    .populate('reviewedBy', 'name email');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship application not found'
      });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update scholarship application (only if pending)
// @route   PUT /api/scholarship/application/:id
// @access  Private (Students only)
router.put('/application/:id', protect, isStudent, scholarshipUpload, handleMulterError, async (req, res) => {
  try {
    const application = await Scholarship.findOne({
      _id: req.params.id,
      student: req.user.id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship application not found'
      });
    }

    // Only allow updates if application is pending
    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update application that is already under review or processed'
      });
    }

    const {
      scholarshipType,
      amountRequested,
      purpose,
      academicDetails,
      financialDetails
    } = req.body;

    // Prepare update data
    const updateData = {};
    
    if (scholarshipType) updateData.scholarshipType = scholarshipType;
    if (amountRequested) updateData.amountRequested = amountRequested;
    if (purpose) updateData.purpose = purpose;
    
    if (academicDetails) {
      updateData.academicDetails = typeof academicDetails === 'string' 
        ? JSON.parse(academicDetails) 
        : academicDetails;
    }
    
    if (financialDetails) {
      updateData.financialDetails = typeof financialDetails === 'string' 
        ? JSON.parse(financialDetails) 
        : financialDetails;
    }

    // Update documents if new files are uploaded
    if (req.files && Object.keys(req.files).length > 0) {
      const newDocuments = { ...application.documents };
      
      if (req.files.incomeProof) {
        newDocuments.incomeProof = req.files.incomeProof[0].path;
      }
      if (req.files.academicTranscripts) {
        newDocuments.academicTranscripts = req.files.academicTranscripts[0].path;
      }
      if (req.files.identityProof) {
        newDocuments.identityProof = req.files.identityProof[0].path;
      }
      if (req.files.bankPassbook) {
        newDocuments.bankPassbook = req.files.bankPassbook[0].path;
      }
      if (req.files.additionalDocuments) {
        newDocuments.additionalDocuments = req.files.additionalDocuments.map(file => ({
          name: file.originalname,
          file: file.path
        }));
      }
      
      updateData.documents = newDocuments;
    }

    const updatedApplication = await Scholarship.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    ).populate('student', 'name email studentId');

    res.status(200).json({
      success: true,
      message: 'Scholarship application updated successfully',
      data: updatedApplication
    });
  } catch (error) {
    console.error('Update application error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages[0] || 'Validation error'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during application update'
    });
  }
});

// @desc    Withdraw scholarship application
// @route   DELETE /api/scholarship/application/:id
// @access  Private (Students only)
router.delete('/application/:id', protect, isStudent, async (req, res) => {
  try {
    const application = await Scholarship.findOne({
      _id: req.params.id,
      student: req.user.id
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship application not found'
      });
    }

    // Only allow withdrawal if application is pending
    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw application that is already under review or processed'
      });
    }

    await Scholarship.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Scholarship application withdrawn successfully'
    });
  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get scholarship statistics for student dashboard
// @route   GET /api/scholarship/stats
// @access  Private (Students only)
router.get('/stats', protect, isStudent, async (req, res) => {
  try {
    const studentId = req.user.id;
    
    const stats = await Scholarship.aggregate([
      { $match: { student: studentId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRequested: { $sum: '$amountRequested' },
          totalApproved: { $sum: '$approvedAmount' }
        }
      }
    ]);

    // Format stats
    const formattedStats = {
      totalApplications: 0,
      pending: 0,
      underReview: 0,
      approved: 0,
      rejected: 0,
      totalAmountRequested: 0,
      totalAmountApproved: 0
    };

    stats.forEach(stat => {
      formattedStats.totalApplications += stat.count;
      formattedStats.totalAmountRequested += stat.totalRequested || 0;
      formattedStats.totalAmountApproved += stat.totalApproved || 0;
      
      switch (stat._id) {
        case 'pending':
          formattedStats.pending = stat.count;
          break;
        case 'under-review':
          formattedStats.underReview = stat.count;
          break;
        case 'approved':
          formattedStats.approved = stat.count;
          break;
        case 'rejected':
          formattedStats.rejected = stat.count;
          break;
      }
    });

    res.status(200).json({
      success: true,
      data: formattedStats
    });
  } catch (error) {
    console.error('Get scholarship stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router; 