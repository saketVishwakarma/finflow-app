const Group = require('../models/Group');
const GroupExpense = require('../models/GroupExpense');
const { simplifyDebts } = require('../utils/debtSimplifier');
const crypto = require('crypto');

exports.getUserGroups = async (req, res) => {
  try {
    const userPhone = req.user.phone || '';
    const groups = await Group.find({
      $or: [
        { createdBy: req.user._id },
        { 'members.user': req.user._id },
        ...(userPhone ? [{ 'members.phone': userPhone }] : [])
      ]
    }).sort({ updatedAt: -1 });

    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createGroup = async (req, res) => {
  try {
    const { name, description, members } = req.body;
    if (!name) return res.status(400).json({ message: 'Group name is required' });

    const inviteCode = crypto.randomBytes(4).toString('hex');
    const formattedMembers = [
      {
        phone: req.user.phone || 'Owner',
        name: req.user.name,
        user: req.user._id
      }
    ];

    if (Array.isArray(members)) {
      members.forEach(m => {
        if (m.phone && m.phone !== req.user.phone) {
          formattedMembers.push({
            phone: m.phone.trim(),
            name: m.name ? m.name.trim() : m.phone.trim(),
            user: null
          });
        }
      });
    }

    const group = await Group.create({
      name,
      description: description || '',
      createdBy: req.user._id,
      inviteCode,
      members: formattedMembers
    });

    res.status(201).json(group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getGroupDetails = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const expenses = await GroupExpense.find({ group: group._id }).sort({ date: -1, createdAt: -1 });
    const { netBalances, settlements } = simplifyDebts(expenses, group.members);

    res.json({
      group,
      expenses,
      netBalances,
      settlements
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addGroupExpense = async (req, res) => {
  try {
    const { title, totalAmount, paidByPhone, splitType, customSplits } = req.body;
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const numAmount = parseFloat(totalAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ message: 'Valid total amount required' });
    }

    const payer = group.members.find(m => m.phone === paidByPhone);
    const paidByName = payer ? payer.name : paidByPhone;

    let splits = [];
    if (!splitType || splitType === 'equal') {
      const splitAmount = Math.round((numAmount / group.members.length) * 100) / 100;
      splits = group.members.map(m => ({
        phone: m.phone,
        name: m.name,
        amountOwed: splitAmount
      }));
    } else if (splitType === 'exact' && Array.isArray(customSplits)) {
      splits = customSplits.map(s => ({
        phone: s.phone,
        name: s.name,
        amountOwed: parseFloat(s.amountOwed) || 0
      }));
    }

    const today = new Date().toISOString().substring(0, 10);
    const newExpense = await GroupExpense.create({
      group: group._id,
      title: title || 'Group Expense',
      totalAmount: numAmount,
      paidByPhone,
      paidByName,
      date: today,
      splits
    });

    res.status(201).json(newExpense);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.joinGroupByInvite = async (req, res) => {
  try {
    const { inviteCode } = req.params;
    const group = await Group.findOne({ inviteCode });
    if (!group) return res.status(404).json({ message: 'Invalid invite code or group link' });

    const existingIndex = group.members.findIndex(m => m.phone === req.user.phone || (m.user && m.user.toString() === req.user._id.toString()));

    if (existingIndex !== -1) {
      group.members[existingIndex].user = req.user._id;
      group.members[existingIndex].name = req.user.name;
    } else {
      group.members.push({
        phone: req.user.phone || `guest_${Date.now()}`,
        name: req.user.name,
        user: req.user._id
      });
    }

    await group.save();
    res.json({ message: 'Joined group successfully', group });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
