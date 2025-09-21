const express = require('express');
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', (req, res) => {
  const { month, year, limit = 10 } = req.query;
  let sql = `
    SELECT e.*, c.name as category_name, c.color as category_color
    FROM expenses e
    LEFT JOIN categories c ON e.category_id = c.id
    WHERE e.user_id = ?
  `;
  let params = [req.user.userId];

  if (month && year) {
    sql += ` AND strftime('%Y-%m', e.date) = ?`;
    params.push(`${year}-${month.toString().padStart(2, '0')}`);
  }

  sql += ` ORDER BY e.date DESC LIMIT ?`;
  params.push(parseInt(limit));

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch expenses' });
    }
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { amount, description, category_id, date } = req.body;

  if (!amount || !date) {
    return res.status(400).json({ error: 'Amount and date are required' });
  }

  const sql = 'INSERT INTO expenses (amount, description, category_id, user_id, date) VALUES (?, ?, ?, ?, ?)';
  db.run(sql, [amount, description, category_id, req.user.userId, date], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to create expense' });
    }
    res.status(201).json({ id: this.lastID, message: 'Expense created successfully' });
  });
});

router.get('/monthly-summary', (req, res) => {
  const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query;

  const sql = `
    SELECT
      c.name as category,
      c.color,
      SUM(e.amount) as total
    FROM expenses e
    LEFT JOIN categories c ON e.category_id = c.id
    WHERE e.user_id = ?
    AND strftime('%Y-%m', e.date) = ?
    GROUP BY e.category_id, c.name, c.color
    ORDER BY total DESC
  `;

  const monthStr = `${year}-${month.toString().padStart(2, '0')}`;

  db.all(sql, [req.user.userId, monthStr], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch monthly summary' });
    }
    res.json(rows);
  });
});

router.get('/total', (req, res) => {
  const { month, year } = req.query;
  let sql = 'SELECT SUM(amount) as total FROM expenses WHERE user_id = ?';
  let params = [req.user.userId];

  if (month && year) {
    sql += ` AND strftime('%Y-%m', date) = ?`;
    params.push(`${year}-${month.toString().padStart(2, '0')}`);
  }

  db.get(sql, params, (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch expense total' });
    }
    res.json({ total: row.total || 0 });
  });
});

module.exports = router;