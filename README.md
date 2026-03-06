# Веб-сервис заявок в ремонтную службу

Система управления заявками для ремонтной службы с ролями диспетчера и мастера.

## Технологии

- Node.js + Express
- SQLite
- Docker

## Функциональность

- Создание заявок клиентами
- Управление заявками диспетчером (назначение мастеров, отмена)
- Работа мастеров с назначенными заявками
- Защита от race condition при одновременном взятии заявки в работу

## Быстрый старт

### Запуск через Docker

```bash
docker compose up
```

Сервер будет доступен на http://localhost:3000

### Запуск без Docker

```bash
npm install
npm start
```

## Веб-интерфейс

- http://localhost:3000/create.html - создание заявки
- http://localhost:3000/dispatcher.html - панель диспетчера
- http://localhost:3000/master.html - панель мастера

## Тестовые пользователи

При первом запуске автоматически создаются:

| ID | Имя | Роль |
|----|-----|------|
| 1 | Диспетчер Иван | dispatcher |
| 2 | Мастер Петр | master |
| 3 | Мастер Сергей | master |

## API Endpoints

### Создание заявки
```bash
POST /requests
Content-Type: application/json

{
  "clientName": "Иван Иванов",
  "phone": "+79001234567",
  "address": "ул. Ленина, 10",
  "problemText": "Не работает холодильник"
}
```

### Диспетчер

```bash
# Получить все заявки (с фильтром по статусу)
GET /dispatcher/requests?status=new

# Назначить мастера
POST /dispatcher/requests/:id/assign
Content-Type: application/json

{
  "masterId": 2
}

# Отменить заявку
POST /dispatcher/requests/:id/cancel
```

### Мастер

```bash
# Получить заявки мастера
GET /master/requests?masterId=2

# Взять заявку в работу
POST /master/requests/:id/take

# Завершить заявку
POST /master/requests/:id/done
```

## Статусы заявок

- `new` - новая заявка
- `assigned` - назначена мастеру
- `in_progress` - в работе
- `done` - выполнена
- `canceled` - отменена

## Тестирование race condition

### PowerShell (Windows)
```powershell
.\race_test.ps1
```

### Bash (Linux/Mac)
```bash
chmod +x race_test.sh
./race_test.sh
```

### Jest тесты
```bash
npm test
```

Тест проверяет, что при двух одновременных запросах на взятие заявки в работу:
- Один запрос возвращает 200 (успех)
- Второй запрос возвращает 409 Conflict (заявка уже взята)

## Структура проекта

```
src/
├── server.js           # Точка входа
├── app.js             # Express приложение
├── db/
│   └── database.js    # SQLite подключение и схема
├── routes/
│   ├── index.js       # Основные роуты
│   ├── dispatcher.js  # Роуты диспетчера
│   └── master.js      # Роуты мастера
public/
├── create.html        # Форма создания заявки
├── dispatcher.html    # Панель диспетчера
└── master.html        # Панель мастера
tests/
└── requests.test.js   # Автотесты
```

## База данных

SQLite база данных создается автоматически при первом запуске.

### Таблица users
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- role (TEXT) - 'dispatcher' или 'master'

### Таблица requests
- id (INTEGER PRIMARY KEY)
- clientName (TEXT)
- phone (TEXT)
- address (TEXT)
- problemText (TEXT)
- status (TEXT)
- assignedTo (INTEGER) - внешний ключ на users.id
- createdAt (DATETIME)
- updatedAt (DATETIME)