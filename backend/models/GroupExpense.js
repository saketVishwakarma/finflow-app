const mongoose = require('mongoose');

const splitDetailSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  name: { type: String, required: true },
  amountOwed: { type: Number, required: true }
});

const groupExpenseSchema = new mongoose.Schema({
  group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  title: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  paidByPhone: { type: String, required: true },
  paidByName: { type: String, required: true },
  date: { type: String, required: true },
  splits: [splitDetailSchema],
  isSettlement: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('GroupExpense', groupExpenseSchema);
