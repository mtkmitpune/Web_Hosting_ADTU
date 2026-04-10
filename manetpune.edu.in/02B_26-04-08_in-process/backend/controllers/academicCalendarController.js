const AcademicCalendar = require('../models/academicCalendarModel');
const AcademicCalendarLog = require('../models/academicCalendarLogModel');
const logAction = async (calendarId, userId, action, message) => {
  try {
    await AcademicCalendarLog.create({
      calendar: calendarId,
      performedBy: userId,
      action,
      message,
    });
  } catch (err) {
    console.error('Failed to log academic calendar action', err);
  }
};

// helpers
const isSuperAdmin = (user) => user && user.role === 'superadmin';
const isWebCoordinator = (user) => user && user.role === 'web_coordinator';

// GET /api/admin/academic-calendar
exports.getCalendars = async (req, res) => {
  try {
    const calendars = await AcademicCalendar.find({ isDeleted: false }).sort({
      createdAt: -1,
    });
    res.json(calendars);
  } catch (err) {
    console.error('Error fetching calendars', err);
    res.status(500).json({ message: 'Failed to fetch calendars' });
  }
};

// POST /api/admin/academic-calendar
exports.createCalendar = async (req, res) => {
  try {
    const { courseName, semesterType, semesterName, academicYear, columns, cells } =
      req.body;

    if (!courseName || !semesterType || !semesterName || !academicYear) {
      return res
        .status(400)
        .json({ message: 'Missing required fields for academic calendar' });
    }

    const calendarHeading = `${semesterType} - ${courseName} - ${semesterName}`;

    const calendar = new AcademicCalendar({
      calendarHeading,
      courseName,
      semesterType,
      semesterName,
      academicYear,
      columns: Array.isArray(columns) ? columns : [],
      cells: Array.isArray(cells) ? cells : [],
      createdBy: req.user.id,
      updatedBy: req.user.id,
      status: isSuperAdmin(req.user) ? 'approved' : 'draft',
    });

    const saved = await calendar.save();
    await logAction(
      saved._id,
      req.user.id,
      'create',
      `Calendar created with status ${saved.status}`
    );
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error creating calendar', err);
    res.status(500).json({ message: 'Failed to create calendar' });
  }
};

// PUT /api/admin/academic-calendar/:id
exports.updateCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const calendar = await AcademicCalendar.findById(id);
    if (!calendar || calendar.isDeleted) {
      return res.status(404).json({ message: 'Calendar not found' });
    }

    const user = req.user;

    // Web coordinator cannot edit live calendars
    if (isWebCoordinator(user) && calendar.status === 'live') {
      return res
        .status(403)
        .json({ message: 'Cannot edit a live calendar as web coordinator' });
    }

    const { courseName, semesterType, semesterName, academicYear, columns, cells } =
      req.body;

    if (courseName) calendar.courseName = courseName;
    if (semesterType) calendar.semesterType = semesterType;
    if (semesterName) calendar.semesterName = semesterName;
    if (academicYear) calendar.academicYear = academicYear;
    if (columns) calendar.columns = columns;
    if (cells) calendar.cells = cells;

    calendar.calendarHeading = `${calendar.semesterType} - ${calendar.courseName} - ${calendar.semesterName}`;
    calendar.updatedBy = user.id;

    // Any edit by coordinator on pending/approved/live should reset status to draft and need re-approval
    if (isWebCoordinator(user) && ['pending', 'approved', 'rejected'].includes(calendar.status)) {
      calendar.status = 'draft';
      calendar.submittedAt = null;
      calendar.approvedAt = null;
      calendar.rejectedAt = null;
      calendar.rejectionReason = null;
    }

    const saved = await calendar.save();
    await logAction(
      saved._id,
      user.id,
      'update',
      `Calendar updated, status ${saved.status}`
    );
    res.json(saved);
  } catch (err) {
    console.error('Error updating calendar', err);
    res.status(500).json({ message: 'Failed to update calendar' });
  }
};

// POST /api/admin/academic-calendar/:id/submit
exports.submitForApproval = async (req, res) => {
  try {
    const { id } = req.params;
    const calendar = await AcademicCalendar.findById(id);
    if (!calendar || calendar.isDeleted) {
      return res.status(404).json({ message: 'Calendar not found' });
    }

    const user = req.user;
    if (!isWebCoordinator(user) && !isSuperAdmin(user)) {
      return res.status(403).json({ message: 'Not allowed to submit calendar' });
    }

    calendar.status = 'pending';
    calendar.submittedAt = new Date();
    calendar.updatedBy = user.id;
    calendar.rejectedAt = null;
    calendar.rejectionReason = null;

    const saved = await calendar.save();
    await logAction(
      saved._id,
      user.id,
      'submit',
      'Calendar submitted for approval'
    );
    res.json(saved);
  } catch (err) {
    console.error('Error submitting calendar', err);
    res.status(500).json({ message: 'Failed to submit calendar for approval' });
  }
};

// POST /api/admin/academic-calendar/:id/approve
exports.approveCalendar = async (req, res) => {
  try {
    const user = req.user;
    if (!isSuperAdmin(user)) {
      return res.status(403).json({ message: 'Only superadmin can approve' });
    }

    const { id } = req.params;
    const calendar = await AcademicCalendar.findById(id);
    if (!calendar || calendar.isDeleted) {
      return res.status(404).json({ message: 'Calendar not found' });
    }

    calendar.status = 'approved';
    calendar.approvedAt = new Date();
    calendar.updatedBy = user.id;
    calendar.rejectedAt = null;
    calendar.rejectionReason = null;

    const saved = await calendar.save();
    await logAction(
      saved._id,
      user.id,
      'approve',
      'Calendar approved by superadmin'
    );
    res.json(saved);
  } catch (err) {
    console.error('Error approving calendar', err);
    res.status(500).json({ message: 'Failed to approve calendar' });
  }
};

// POST /api/admin/academic-calendar/:id/reject
exports.rejectCalendar = async (req, res) => {
  try {
    const user = req.user;
    if (!isSuperAdmin(user)) {
      return res.status(403).json({ message: 'Only superadmin can reject' });
    }

    const { id } = req.params;
    const { reason } = req.body;

    const calendar = await AcademicCalendar.findById(id);
    if (!calendar || calendar.isDeleted) {
      return res.status(404).json({ message: 'Calendar not found' });
    }

    calendar.status = 'rejected';
    calendar.rejectedAt = new Date();
    calendar.rejectionReason = reason || 'Rejected by superadmin';
    calendar.updatedBy = user.id;

    const saved = await calendar.save();
    await logAction(
      saved._id,
      user.id,
      'reject',
      `Calendar rejected: ${calendar.rejectionReason}`
    );
    res.json(saved);
  } catch (err) {
    console.error('Error rejecting calendar', err);
    res.status(500).json({ message: 'Failed to reject calendar' });
  }
};

// POST /api/admin/academic-calendar/:id/publish
exports.publishCalendar = async (req, res) => {
  try {
    const user = req.user;
    if (!isSuperAdmin(user)) {
      return res.status(403).json({ message: 'Only superadmin can publish' });
    }

    const { id } = req.params;
    const calendar = await AcademicCalendar.findById(id);
    if (!calendar || calendar.isDeleted) {
      return res.status(404).json({ message: 'Calendar not found' });
    }

    if (!['approved', 'live'].includes(calendar.status)) {
      return res
        .status(400)
        .json({ message: 'Calendar must be approved before going live' });
    }

    calendar.status = 'live';
    calendar.updatedBy = user.id;

    const saved = await calendar.save();
    await logAction(
      saved._id,
      user.id,
      'publish',
      'Calendar marked as live'
    );
    res.json(saved);
  } catch (err) {
    console.error('Error publishing calendar', err);
    res.status(500).json({ message: 'Failed to publish calendar' });
  }
};

// DELETE /api/admin/academic-calendar/:id
exports.deleteCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const calendar = await AcademicCalendar.findById(id);
    if (!calendar || calendar.isDeleted) {
      return res.status(404).json({ message: 'Calendar not found' });
    }

    calendar.isDeleted = true;
    calendar.updatedBy = req.user.id;

    await calendar.save();
    await logAction(
      calendar._id,
      req.user.id,
      'delete',
      'Calendar soft deleted'
    );
    res.json({ message: 'Calendar deleted' });
  } catch (err) {
    console.error('Error deleting calendar', err);
    res.status(500).json({ message: 'Failed to delete calendar' });
  }
};


