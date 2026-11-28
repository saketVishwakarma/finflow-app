const Expense = require('../models/Expense');
const RecurringRule = require('../models/RecurringRule');

function getDatesForMonth(rule, targetMonth) {
  const dates = [];
  const [tYear, tMonth] = targetMonth.split('-').map(Number);
  const daysInMonth = new Date(tYear, tMonth, 0).getDate();
  const start = new Date(rule.startDate);
  const monthStart = new Date(tYear, tMonth - 1, 1);
  const monthEnd = new Date(tYear, tMonth - 1, daysInMonth, 23, 59, 59);

  if (monthEnd < start) return dates;

  if (rule.frequency === 'monthly') {
    const day = Math.min(rule.dueDayOfMonth || 1, daysInMonth);
    const dateStr = `${targetMonth}-${String(day).padStart(2, '0')}`;
    if (new Date(dateStr) >= start) dates.push(dateStr);
  } else if (rule.frequency === 'yearly') {
    if (rule.dueMonthOfYear === tMonth) {
      const day = Math.min(rule.dueDayOfMonth || 1, daysInMonth);
      const dateStr = `${targetMonth}-${String(day).padStart(2, '0')}`;
      if (new Date(dateStr) >= start) dates.push(dateStr);
    }
  } else if (rule.frequency === 'custom_days') {
    const interval = (rule.intervalDays || 30) * 86400000;
    let cur = start.getTime();
    while (cur <= monthEnd.getTime()) {
      if (cur >= monthStart.getTime()) {
        const d = new Date(cur);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dates.push(`${y}-${m}-${day}`);
      }
      cur += interval;
    }
  }
  return dates;
}

exports.getMonthExpenses = async (req, res) => {
  try {
    const { month } = req.query;
    if (!month) return res.status(400).json({ message: 'Month query param required (YYYY-MM)' });

    let records = await Expense.find({ user: req.user._id, month }).sort({ date: 1 });

    const activeRules = await RecurringRule.find({ user: req.user._id, active: true });
    for (const rule of activeRules) {
      const expectedDates = getDatesForMonth(rule, month);
      for (const d of expectedDates) {
        const exists = records.some(r => 
          r.recurringRuleId && r.recurringRuleId.toString() === rule._id.toString() && r.date === d
        );
        if (!exists) {
          const generated = await Expense.create({
            user: req.user._id,
            title: rule.title,
            amount: rule.amount,
            category: rule.category,
            type: 'expense',
            month: month,
            date: d,
            status: 'upcoming',
            isRecurring: true,
            recurringRuleId: rule._id
          });
          records.push(generated);
        }
      }
    }

    records.sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addExpense = async (req, res) => {
  try {
    const { 
      title, 
      amount, 
      category, 
      type, 
      date, 
      status, 
      isRecurring, 
      frequency, 
      intervalDays,
      dueDayOfMonth,
      dueMonthOfYear
    } = req.body;

    const month = date.substring(0, 7);
    const dateObj = new Date(date);
    let recurringRuleId = null;

    if (isRecurring) {
      const rule = await RecurringRule.create({
        user: req.user._id,
        title,
        amount,
        category,
        frequency: frequency || 'monthly',
        intervalDays: intervalDays || 30,
        startDate: date,
        dueDayOfMonth: dueDayOfMonth || dateObj.getDate(),
        dueMonthOfYear: dueMonthOfYear || (dateObj.getMonth() + 1),
        active: true
      });
      recurringRuleId = rule._id;
    }

    const record = await Expense.create({
      user: req.user._id,
      title,
      amount,
      category,
      type: type || 'expense',
      month,
      date,
      status: status || 'paid',
      isRecurring: !!isRecurring,
      recurringRuleId
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const record = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!record) return res.status(404).json({ message: 'Transaction not found or unauthorized' });

    record.status = record.status === 'paid' ? 'upcoming' : 'paid';
    await record.save();
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const record = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!record) return res.status(404).json({ message: 'Transaction not found or unauthorized' });
    res.json({ message: 'Transaction removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
