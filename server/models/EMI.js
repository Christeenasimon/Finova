const mongoose = require('mongoose');

const emiSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  loanType: { type: String, enum: ['home', 'education', 'vehicle', 'personal'], required: true },
  loanName: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  remainingAmount: { type: Number, required: true },
  interestRate: { type: Number, required: true }, // Interest rate percentage (e.g. 10.5)
  monthlyEmi: { type: Number, required: true },
  nextEmiDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('EMI', emiSchema);
