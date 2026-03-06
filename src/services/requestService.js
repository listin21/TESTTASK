const { db } = require('../db/database');

const createRequest = (data) => {
  return new Promise((resolve, reject) => {
    const { client_name, phone, description } = data;
    db.run(
      'INSERT INTO requests (client_name, phone, description) VALUES (?, ?, ?)',
      [client_name, phone, description],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      }
    );
  });
};

const getAllRequests = () => {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM requests ORDER BY created_at DESC', (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const getRequestById = (id) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM requests WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const updateRequestStatus = (id, status) => {
  return new Promise((resolve, reject) => {
    db.run('UPDATE requests SET status = ? WHERE id = ?', [status, id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

module.exports = { createRequest, getAllRequests, getRequestById, updateRequestStatus };
