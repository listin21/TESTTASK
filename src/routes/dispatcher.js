const express = require('express');
const router = express.Router();
const { db } = require('../db/database');

router.get('/requests', (req, res) => {
  const { status } = req.query;
  
  let query = 'SELECT * FROM requests';
  const params = [];
  
  if (status) {
    query += ' WHERE status = ?';
    params.push(status);
  }
  
  query += ' ORDER BY createdAt DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.post('/requests/:id/assign', (req, res) => {
  const { id } = req.params;
  const { masterId } = req.body;
  
  if (!masterId) {
    return res.status(400).json({ error: 'masterId обязателен' });
  }
  
  db.run(
    `UPDATE requests SET status = 'assigned', assignedTo = ?, updatedAt = CURRENT_TIMESTAMP 
     WHERE id = ?`,
    [masterId, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Заявка не найдена' });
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

router.post('/requests/:id/cancel', (req, res) => {
  const { id } = req.params;
  
  db.run(
    `UPDATE requests SET status = 'canceled', updatedAt = CURRENT_TIMESTAMP 
     WHERE id = ?`,
    [id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Заявка не найдена' });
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
