const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: String, required: true }, // Format "YYYY-MM"
  totalLimit: { type: Number, required: true },
  categoryBudgets: {
    type: Map,
    of: Number,
    default: {}
  },
  notificationsSent: { type: [String], default: [] }, // Tracks which category warnings have been sent (e.g. "Food:80", "Food:100")
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Budget', budgetSchema);
