const express = require('express');
const Scholarship = require('../models/Scholarship');
const User = require('../models/User');
const { protect, isAdmin } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all scholarship applications
// @route   GET /api/admin/applications
// @access  Private (Admin only)
router.get('/applications', protect, isAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;
    
    // Filter options
    const { status, scholarshipType, sortBy = 'applicationDate', sortOrder = 'desc' } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (scholarshipType) {
      query.scholarshipType = scholarshipType;
    }

    // Search functionality
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { applicationId: searchRegex },
        { purpose: searchRegex }
      ];
    }

    const total = await Scholarship.countDocuments(query);
    
    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const applications = await Scholarship.find(query)
      .populate('student', 'name email studentId institution course year phone')
      .populate('reviewedBy', 'name email')
      .sort(sortOptions)
      .limit(limit)
      .skip(startIndex);

    // Add eligibility score to each application
    const applicationsWithScore = applications.map(app => {
      const appObj = app.toObject();
      appObj.eligibilityScore = app.calculateEligibilityScore();
      return appObj;
    });

    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalApplications: total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      data: applicationsWithScore,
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
// @route   GET /api/admin/application/:id
// @access  Private (Admin only)
router.get('/application/:id', protect, isAdmin, async (req, res) => {
  try {
    const application = await Scholarship.findById(req.params.id)
      .populate('student', 'name email studentId institution course year phone address dateOfBirth gpa familyIncome')
      .populate('reviewedBy', 'name email');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship application not found'
      });
    }

    // Add eligibility score
    const applicationObj = application.toObject();
    applicationObj.eligibilityScore = application.calculateEligibilityScore();

    res.status(200).json({
      success: true,
      data: applicationObj
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update scholarship application status
// @route   PUT /api/admin/application/:id/status
// @access  Private (Admin only)
router.put('/application/:id/status', protect, isAdmin, async (req, res) => {
  try {
    const { status, adminRemarks, approvedAmount } = req.body;

    const validStatuses = ['pending', 'under-review', 'approved', 'rejected', 'on-hold'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Valid statuses are: ' + validStatuses.join(', ')
      });
    }

    const application = await Scholarship.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship application not found'
      });
    }

    // Update status and admin information
    application.updateStatus(status, req.user.id, adminRemarks);
    
    if (status === 'approved' && approvedAmount) {
      if (approvedAmount > application.amountRequested) {
        return res.status(400).json({
          success: false,
          message: 'Approved amount cannot be greater than requested amount'
        });
      }
      application.approvedAmount = approvedAmount;
      application.disbursementDate = new Date();
    }

    await application.save();

    // Populate for response
    await application.populate('student', 'name email studentId');
    await application.populate('reviewedBy', 'name email');

    res.status(200).json({
      success: true,
      message: `Application ${status} successfully`,
      data: application
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during status update'
    });
  }
});

// @desc    Bulk update applications status
// @route   PUT /api/admin/applications/bulk-update
// @access  Private (Admin only)
router.put('/applications/bulk-update', protect, isAdmin, async (req, res) => {
  try {
    const { applicationIds, status, adminRemarks } = req.body;

    if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide application IDs'
      });
    }

    const validStatuses = ['pending', 'under-review', 'approved', 'rejected', 'on-hold'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const updateData = {
      status,
      reviewedBy: req.user.id,
      reviewedAt: new Date()
    };

    if (adminRemarks) {
      updateData.adminRemarks = adminRemarks;
    }

    const result = await Scholarship.updateMany(
      { _id: { $in: applicationIds } },
      updateData
    );

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} applications updated successfully`,
      data: {
        modifiedCount: result.modifiedCount,
        matchedCount: result.matchedCount
      }
    });
  } catch (error) {
    console.error('Bulk update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bulk update'
    });
  }
});

// @desc    Get scholarship applications statistics
// @route   GET /api/admin/statistics
// @access  Private (Admin only)
router.get('/statistics', protect, isAdmin, async (req, res) => {
  try {
    // Overall statistics
    const totalApplications = await Scholarship.countDocuments();
    const pendingApplications = await Scholarship.countDocuments({ status: 'pending' });
    const underReviewApplications = await Scholarship.countDocuments({ status: 'under-review' });
    const approvedApplications = await Scholarship.countDocuments({ status: 'approved' });
    const rejectedApplications = await Scholarship.countDocuments({ status: 'rejected' });

    // Amount statistics
    const amountStats = await Scholarship.aggregate([
      {
        $group: {
          _id: null,
          totalRequested: { $sum: '$amountRequested' },
          totalApproved: { $sum: '$approvedAmount' },
          avgRequested: { $avg: '$amountRequested' },
          avgApproved: { $avg: '$approvedAmount' }
        }
      }
    ]);

    // Applications by type
    const applicationsByType = await Scholarship.aggregate([
      {
        $group: {
          _id: '$scholarshipType',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amountRequested' }
        }
      }
    ]);

    // Applications by month (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const applicationsByMonth = await Scholarship.aggregate([
      {
        $match: {
          createdAt: { $gte: twelveMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 },
          approved: {
            $sum: {
              $cond: [{ $eq: ['$status', 'approved'] }, 1, 0]
            }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Top institutions
    const topInstitutions = await Scholarship.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'student',
          foreignField: '_id',
          as: 'studentInfo'
        }
      },
      {
        $unwind: '$studentInfo'
      },
      {
        $group: {
          _id: '$studentInfo.institution',
          count: { $sum: 1 },
          approvedCount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'approved'] }, 1, 0]
            }
          }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
    ]);

    const statistics = {
      overall: {
        totalApplications,
        pendingApplications,
        underReviewApplications,
        approvedApplications,
        rejectedApplications,
        approvalRate: totalApplications > 0 ? ((approvedApplications / totalApplications) * 100).toFixed(2) : 0
      },
      amounts: amountStats[0] || {
        totalRequested: 0,
        totalApproved: 0,
        avgRequested: 0,
        avgApproved: 0
      },
      byType: applicationsByType,
      byMonth: applicationsByMonth,
      topInstitutions
    };

    res.status(200).json({
      success: true,
      data: statistics
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get recent activity
// @route   GET /api/admin/recent-activity
// @access  Private (Admin only)
router.get('/recent-activity', protect, isAdmin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;

    // Recent applications
    const recentApplications = await Scholarship.find()
      .populate('student', 'name email studentId institution')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit / 2);

    // Recent status changes
    const recentStatusChanges = await Scholarship.find({ reviewedAt: { $exists: true } })
      .populate('student', 'name email studentId')
      .populate('reviewedBy', 'name email')
      .sort({ reviewedAt: -1 })
      .limit(limit / 2);

    const activity = {
      recentApplications,
      recentStatusChanges
    };

    res.status(200).json({
      success: true,
      data: activity
    });
  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get students list
// @route   GET /api/admin/students
// @access  Private (Admin only)
router.get('/students', protect, isAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;
    
    const { search, institution, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    let query = { role: 'student' };
    
    if (institution) {
      query.institution = institution;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { studentId: searchRegex },
        { institution: searchRegex }
      ];
    }

    const total = await User.countDocuments(query);
    
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const students = await User.find(query)
      .select('-password')
      .sort(sortOptions)
      .limit(limit)
      .skip(startIndex);

    // Get application counts for each student
    const studentsWithStats = await Promise.all(
      students.map(async (student) => {
        const applicationCount = await Scholarship.countDocuments({ student: student._id });
        const approvedCount = await Scholarship.countDocuments({ 
          student: student._id, 
          status: 'approved' 
        });
        
        return {
          ...student.toObject(),
          applicationCount,
          approvedCount
        };
      })
    );

    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalStudents: total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      data: studentsWithStats,
      pagination
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get student details with applications
// @route   GET /api/admin/student/:id
// @access  Private (Admin only)
router.get('/student/:id', protect, isAdmin, async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' })
      .select('-password');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Get student's applications
    const applications = await Scholarship.find({ student: req.params.id })
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        student,
        applications
      }
    });
  } catch (error) {
    console.error('Get student details error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router; 