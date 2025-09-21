const express = require('express');
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', (req, res) => {
  const sql = `
    SELECT b.*, c.name as category_name
    FROM budgets b
    LEFT JOIN categories c ON b.category_id = c.id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `;

  db.all(sql, [req.user.userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch budgets' });
    }
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { category_id, amount, period = 'monthly' } = req.body;

  if (!category_id || !amount) {
    return res.status(400).json({ error: 'Category and amount are required' });
  }

  const sql = 'INSERT INTO budgets (category_id, amount, period, user_id) VALUES (?, ?, ?, ?)';
  db.run(sql, [category_id, amount, period, req.user.userId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to create budget' });
    }
    res.status(201).json({ id: this.lastID, message: 'Budget created successfully' });
  });
});

module.exports = router;