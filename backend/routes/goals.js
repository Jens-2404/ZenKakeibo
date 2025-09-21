const express = require('express');
const db = require('../models/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

router.get('/', (req, res) => {
  const sql = 'SELECT * FROM savings_goals WHERE user_id = ? ORDER BY created_at DESC';

  db.all(sql, [req.user.userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch goals' });
    }
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { title, target_amount, target_date, current_amount = 0 } = req.body;

  if (!title || !target_amount) {
    return res.status(400).json({ error: 'Title and target amount are required' });
  }

  const sql = 'INSERT INTO savings_goals (title, target_amount, current_amount, target_date, user_id) VALUES (?, ?, ?, ?, ?)';
  db.run(sql, [title, target_amount, current_amount, target_date, req.user.userId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to create goal' });
    }
    res.status(201).json({ id: this.lastID, message: 'Goal created successfully' });
  });
});

router.put('/:id/progress', (req, res) => {
  const { current_amount } = req.body;
  const goalId = req.params.id;

  if (current_amount === undefined) {
    return res.status(400).json({ error: 'Current amount is required' });
  }

  const sql = 'UPDATE savings_goals SET current_amount = ? WHERE id = ? AND user_id = ?';
  db.run(sql, [current_amount, goalId, req.user.userId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to update goal progress' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    res.json({ message: 'Goal progress updated successfully' });
  });
});

module.exports = router;