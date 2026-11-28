const mongoose = require('mongoose');

const recurringRuleSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'custom_days', 'monthly', 'yearly'],
    default: 'monthly'
  },
  intervalDays: { type: Number, default: 30 },
  startDate: { type: String, required: true },
  dueDayOfMonth: { type: Number, min: 1, max: 31, default: 1 },
  dueMonthOfYear: { type: Number, min: 1, max: 12, default: 1 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('RecurringRule', recurringRuleSchema);
