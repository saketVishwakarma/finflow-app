const express = require('express');
const router = express.Router();
const { getUserGroups, createGroup, getGroupDetails, addGroupExpense, joinGroupByInvite } = require('../controllers/groupController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getUserGroups);
router.post('/', createGroup);
router.get('/:id/details', getGroupDetails);
router.post('/:id/expenses', addGroupExpense);
router.post('/join/:inviteCode', joinGroupByInvite);

module.exports = router;
