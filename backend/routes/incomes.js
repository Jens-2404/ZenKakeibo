const express = require('express');
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', (req, res) => {
  const { month, year, limit = 10 } = req.query;
  let sql = `
    SELECT i.*, c.name as category_name, c.color as category_color
    FROM incomes i
    LEFT JOIN categories c ON i.category_id = c.id
    WHERE i.user_id = ?
  `;
  let params = [req.user.userId];

  if (month && year) {
    sql += ` AND strftime('%Y-%m', i.date) = ?`;
    params.push(`${year}-${month.toString().padStart(2, '0')}`);
  }

  sql += ` ORDER BY i.date DESC LIMIT ?`;
  params.push(parseInt(limit));

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch incomes' });
    }
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { amount, description, category_id, date } = req.body;

  if (!amount || !date) {
    return res.status(400).json({ error: 'Amount and date are required' });
  }

  const sql = 'INSERT INTO incomes (amount, description, category_id, user_id, date) VALUES (?, ?, ?, ?, ?)';
  db.run(sql, [amount, description, category_id, req.user.userId, date], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to create income' });
    }
    res.status(201).json({ id: this.lastID, message: 'Income created successfully' });
  });
});

router.get('/total', (req, res) => {
  const { month, year } = req.query;
  let sql = 'SELECT SUM(amount) as total FROM incomes WHERE user_id = ?';
  let params = [req.user.userId];

  if (month && year) {
    sql += ` AND strftime('%Y-%m', date) = ?`;
    params.push(`${year}-${month.toString().padStart(2, '0')}`);
  }

  db.get(sql, params, (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch income total' });
    }
    res.json({ total: row.total || 0 });
  });
});

module.exports = router;