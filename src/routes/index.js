const express = require('express');
const router = express.Router();
const { db } = require('../db/database');
const dispatcherRoutes = require('./dispatcher');
const masterRoutes = require('./master');

router.get('/', (req, res) => {
  res.redirect('/create.html');
});

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.post('/requests', (req, res) => {
  const { clientName, phone, address, problemText } = req.body;

  if (!clientName || !phone || !address || !problemText) {
    return res.status(400).json({ error: 'Все поля обязательны' });
  }

  db.run(
    `INSERT INTO requests (clientName, phone, address, problemText, status) 
     VALUES (?, ?, ?, ?, 'new')`,
    [clientName, phone, address, problemText],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.get('SELECT * FROM requests WHERE id = ?', [this.lastID], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json(row);
      });
    }
  );
});

router.use('/dispatcher', dispatcherRoutes);
router.use('/master', masterRoutes);

module.exports = router;
