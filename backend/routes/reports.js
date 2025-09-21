const express = require('express');
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/monthly-comparison', (req, res) => {
  const sql = `
    SELECT
      strftime('%Y-%m', date) as month,
      'income' as type,
      SUM(amount) as total
    FROM incomes
    WHERE user_id = ?
    GROUP BY strftime('%Y-%m', date)

    UNION ALL

    SELECT
      strftime('%Y-%m', date) as month,
      'expense' as type,
      SUM(amount) as total
    FROM expenses
    WHERE user_id = ?
    GROUP BY strftime('%Y-%m', date)

    ORDER BY month DESC
    LIMIT 12
  `;

  db.all(sql, [req.user.userId, req.user.userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch monthly comparison' });
    }

    const monthlyData = {};
    rows.forEach(row => {
      if (!monthlyData[row.month]) {
        monthlyData[row.month] = { month: row.month, income: 0, expense: 0 };
      }
      monthlyData[row.month][row.type] = row.total;
    });

    res.json(Object.values(monthlyData).reverse());
  });
});

router.get('/dashboard-summary', (req, res) => {
  const { month, year } = req.query;
  const currentMonth = month || (new Date().getMonth() + 1);
  const currentYear = year || new Date().getFullYear();
  const monthStr = `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;

  const queries = [
    // Total income for current month
    `SELECT COALESCE(SUM(amount), 0) as total FROM incomes
     WHERE user_id = ? AND strftime('%Y-%m', date) = ?`,

    // Total expenses for current month
    `SELECT COALESCE(SUM(amount), 0) as total FROM expenses
     WHERE user_id = ? AND strftime('%Y-%m', date) = ?`,

    // Current savings goal progress
    `SELECT
       SUM(target_amount) as total_target,
       SUM(current_amount) as total_current
     FROM savings_goals WHERE user_id = ?`,

    // Expense categories for current month
    `SELECT
       c.name as category,
       c.color,
       SUM(e.amount) as total
     FROM expenses e
     LEFT JOIN categories c ON e.category_id = c.id
     WHERE e.user_id = ? AND strftime('%Y-%m', e.date) = ?
     GROUP BY e.category_id, c.name, c.color
     ORDER BY total DESC`
  ];

  Promise.all([
    new Promise((resolve, reject) => {
      db.get(queries[0], [req.user.userId, monthStr], (err, row) => {
        if (err) reject(err);
        else resolve(row.total);
      });
    }),
    new Promise((resolve, reject) => {
      db.get(queries[1], [req.user.userId, monthStr], (err, row) => {
        if (err) reject(err);
        else resolve(row.total);
      });
    }),
    new Promise((resolve, reject) => {
      db.get(queries[2], [req.user.userId], (err, row) => {
        if (err) reject(err);
        else resolve({ target: row.total_target || 0, current: row.total_current || 0 });
      });
    }),
    new Promise((resolve, reject) => {
      db.all(queries[3], [req.user.userId, monthStr], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    })
  ])
  .then(([income, expenses, savings, expenseCategories]) => {
    res.json({
      month: monthStr,
      income,
      expenses,
      savings,
      expenseCategories
    });
  })
  .catch(err => {
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  });
});

module.exports = router;