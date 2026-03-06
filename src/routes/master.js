const express = require('express');
const router = express.Router();
const { db } = require('../db/database');

router.get('/requests', (req, res) => {
  const { masterId } = req.query;
  
  if (!masterId) {
    return res.status(400).json({ error: 'masterId обязателен' });
  }
  
  db.all(
    'SELECT * FROM requests WHERE assignedTo = ? ORDER BY createdAt DESC',
    [masterId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

router.post('/requests/:id/take', (req, res) => {
  const { id } = req.params;
  
  db.run(
    `UPDATE requests SET status = 'in_progress', updatedAt = CURRENT_TIMESTAMP 
     WHERE id = ? AND status = 'assigned'`,
    [id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(409).json({ error: 'Заявка уже взята в работу или недоступна' });
      }
      
      db.get('SELECT * FROM requests WHERE id = ?', [id], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json(row);
      });
    }
  );
});

router.post('/requests/:id/done', (req, res) => {
  const { id } = req.params;
  
  db.run(
    `UPDATE requests SET status = 'done', updatedAt = CURRENT_TIMESTAMP 
     WHERE id = ? AND status = 'in_progress'`,
    [id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Заявка не найдена или статус не in_progress' });
      }
      
      db.get('SELECT * FROM requests WHERE id = ?', [id], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json(row);
      });
    }
  );
});

module.exports = router;
