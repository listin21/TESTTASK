#!/bin/bash

echo "Отправка двух параллельных запросов на /master/requests/1/take..."
echo ""

# Отправляем два параллельных curl запроса
curl -X POST http://localhost:3000/master/requests/1/take \
  -H "Content-Type: application/json" \
  -w "\nHTTP Status: %{http_code}\n" \
  -s &

curl -X POST http://localhost:3000/master/requests/1/take \
  -H "Content-Type: application/json" \
  -w "\nHTTP Status: %{http_code}\n" \
  -s &

# Ждем завершения обоих запросов
wait

echo ""
echo "Тест завершен. Один запрос должен вернуть 200, другой 409."
