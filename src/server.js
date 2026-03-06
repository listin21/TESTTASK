const app = require('./app');
const { initDatabase, seedDatabase } = require('./db/database');

const PORT = 3000;

initDatabase()
  .then(() => seedDatabase())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`);
    });
  });
