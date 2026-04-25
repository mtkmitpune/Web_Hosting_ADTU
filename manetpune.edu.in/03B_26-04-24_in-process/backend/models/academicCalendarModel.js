const mongoose = require('mongoose');

const CalendarCellSchema = new mongoose.Schema(
  {
    rowIndex: { type: Number, required: true },
    colIndex: { type: Number, required: true },
    value: { type: String, default: '' },
  },
  { _id: false }
);

const AcademicCalendarSchema = new mongoose.Schema(
  {
    calendarHeading: {
      type: String,
      required: true,
      trim: true,
    },
    courseName: {
      type: String,
      required: true,
      trim: true,
    },
    semesterType: {
      type: String,
      required: true,
      enum: ['Odd', 'Even', 'Summer', 'Other'],
    },
    semesterName: {
      type: String,
      required: true,
      trim: true,
    },
    academicYear: {
      type: String,
      required: true,
      trim: true,
    },
    columns: [
      {
        key: { type: String, required: true, trim: true },
        label: { type: String, required: true, trim: true },
      },
    ],
    cells: [CalendarCellSchema],
    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected', 'live'],
      default: 'draft',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
    },
    submittedAt: Date,
    approvedAt: Date,
    rejectedAt: Date,
    rejectionReason: String,
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AcademicCalendar', AcademicCalendarSchema);

























