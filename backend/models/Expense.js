const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { 
    type: String, 
    enum: ['Salary/Income', 'Subscriptions', 'Grocery & Essentials', 'Investment / SIP', 'Bills & Recharge', 'Discretionary', 'Dining & Outing'],
    required: true 
  },
  type: { type: String, enum: ['expense', 'income'], default: 'expense' },
  month: { type: String, required: true, index: true }, // Format: YYYY-MM
  date: { type: String, required: true },               // Format: YYYY-MM-DD
  status: { type: String, enum: ['paid', 'upcoming'], default: 'paid' },
  isRecurring: { type: Boolean, default: false },
  recurringRuleId: { type: mongoose.Schema.Types.ObjectId, ref: 'RecurringRule', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
