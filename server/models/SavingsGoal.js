const mongoose = require('mongoose');

const savingsGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  targetAmount: { type: Number, required: true },
  currentAmount: { type: Number, default: 0 },
  targetDate: { type: Date, required: true },
  category: { type: String, default: '' },
  autoSaveSuggested: { type: Number, default: 0 }, // Monthly recommended saving
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SavingsGoal', savingsGoalSchema);
