const express = require('express');
const router = express.Router();
const { getMonthExpenses, addExpense, toggleStatus, deleteExpense } = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getMonthExpenses);
router.post('/', addExpense);
router.patch('/:id/toggle-status', toggleStatus);
router.delete('/:id', deleteExpense);

module.exports = router;
