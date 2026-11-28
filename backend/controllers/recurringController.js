const RecurringRule = require('../models/RecurringRule');

exports.getRecurringRules = async (req, res) => {
  try {
    const rules = await RecurringRule.find({ user: req.user._id });
    res.json(rules);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createRecurringRule = async (req, res) => {
  try {
    const rule = await RecurringRule.create({ ...req.body, user: req.user._id });
    res.status(201).json(rule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleRecurringRule = async (req, res) => {
  try {
    const rule = await RecurringRule.findOne({ _id: req.params.id, user: req.user._id });
    if (!rule) return res.status(404).json({ message: 'Rule not found' });
    rule.active = !rule.active;
    await rule.save();
    res.json(rule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
