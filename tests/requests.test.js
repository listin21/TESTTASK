const request = require('supertest');
const app = require('../src/app');
const { initDatabase, db } = require('../src/db/database');

beforeAll(async () => {
  await initDatabase();
});

afterAll((done) => {
  db.close(done);
});

describe('Requests API', () => {
  test('должен создать новую заявку', async () => {
    const newRequest = {
      clientName: 'Тестовый клиент',
      phone: '+79001112233',
      address: 'ул. Тестовая, 1',
      problemText: 'Тестовая проблема'
    };

    const response = await request(app)
      .post('/requests')
      .send(newRequest)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.clientName).toBe(newRequest.clientName);
    expect(response.body.status).toBe('new');
  });

  test('два параллельных запроса take - один 200, второй 409', async () => {
    const assignResponse = await request(app)
      .post('/dispatcher/requests/1/assign')
      .send({ masterId: 2 });

    const requestId = assignResponse.body.id;

    const [response1, response2] = await Promise.all([
      request(app).post(`/master/requests/${requestId}/take`),
      request(app).post(`/master/requests/${requestId}/take`)
    ]);

    const statuses = [response1.status, response2.status].sort();
    
    expect(statuses).toEqual([200, 409]);
  });
});
