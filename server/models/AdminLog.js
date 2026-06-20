const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  userName: { type: String, default: 'Guest' },
  actionType: { type: String, required: true }, // e.g. "AUTH_LOGIN", "EXPORT_PDF", "FEEDBACK_SUBMIT"
  details: { type: String, default: '' },
  feedbackRating: { type: Number, default: null }, // If rating
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AdminLog', adminLogSchema);
