const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'requests.db');
const db = new sqlite3.Database(dbPath);

const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          role TEXT NOT NULL CHECK(role IN ('dispatcher', 'master'))
        )
      `);

      db.run(`
        CREATE TABLE IF NOT EXISTS requests (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          clientName TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          problemText TEXT NOT NULL,
          status TEXT DEFAULT 'new',
          assignedTo INTEGER,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (assignedTo) REFERENCES users(id)
        )
      `, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
};

const seedDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        
        if (row.count > 0) {
          resolve();
          return;
        }

        db.run(`INSERT INTO users (name, role) VALUES ('Диспетчер Иван', 'dispatcher')`);
        db.run(`INSERT INTO users (name, role) VALUES ('Мастер Петр', 'master')`);
        db.run(`INSERT INTO users (name, role) VALUES ('Мастер Сергей', 'master')`);

        db.run(`INSERT INTO requests (clientName, phone, address, problemText, status) 
                VALUES ('Анна Смирнова', '+79001234567', 'ул. Ленина, 10', 'Не работает холодильник', 'new')`);
        
        db.run(`INSERT INTO requests (clientName, phone, address, problemText, status, assignedTo) 
                VALUES ('Иван Петров', '+79007654321', 'пр. Мира, 25', 'Течет кран на кухне', 'assigned', 2)`);
        
        db.run(`INSERT INTO requests (clientName, phone, address, problemText, status, assignedTo) 
                VALUES ('Мария Козлова', '+79009876543', 'ул. Садовая, 5', 'Не включается стиральная машина', 'in_progress', 3)`);
        
        db.run(`INSERT INTO requests (clientName, phone, address, problemText, status, assignedTo) 
                VALUES ('Олег Сидоров', '+79005551234', 'ул. Парковая, 15', 'Сломалась дверь шкафа', 'done', 2)`);
        
        db.run(`INSERT INTO requests (clientName, phone, address, problemText, status) 
                VALUES ('Елена Волкова', '+79003332211', 'пр. Победы, 30', 'Отменена по просьбе клиента', 'canceled')`, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });
  });
};

module.exports = { db, initDatabase, seedDatabase };
