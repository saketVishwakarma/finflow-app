const mongoose = require('mongoose');

const groupMemberSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  name: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
});

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  inviteCode: { type: String, unique: true, required: true },
  members: [groupMemberSchema]
}, { timestamps: true });

module.exports = mongoose.model('Group', groupSchema);
