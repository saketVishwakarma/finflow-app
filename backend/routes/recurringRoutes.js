const express = require('express');
const router = express.Router();
const { getRecurringRules, createRecurringRule, toggleRecurringRule } = require('../controllers/recurringController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getRecurringRules);
router.post('/', createRecurringRule);
router.patch('/:id/toggle', toggleRecurringRule);

module.exports = router;
