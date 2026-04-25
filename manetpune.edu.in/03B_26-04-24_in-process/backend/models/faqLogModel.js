const mongoose = require('mongoose');

const FaqLogSchema = new mongoose.Schema(
  {
    faq: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faq',
      required: true,
    },
    action: {
      type: String,
      enum: ['create', 'update', 'submit', 'approve', 'reject', 'publish', 'delete'],
      required: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      required: true,
    },
    message: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FaqLog', FaqLogSchema);

























