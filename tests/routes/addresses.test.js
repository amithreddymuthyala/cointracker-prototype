process.env.MOCK_BLOCKCHAIR = '1';
const app = require('../../src/server');
const request = require('supertest');

test('add + list + delete address', async () => {
  const add = await request(app).post('/api/addresses').send({ address: 'bc1qexample0001' });
  expect(add.status).toBe(201);
  const list = await request(app).get('/api/addresses');
  expect(list.status).toBe(200);
  expect(list.body.some(a => a.address === 'bc1qexample0001')).toBeTruthy();
  const del = await request(app).delete('/api/addresses/bc1qexample0001');
  expect(del.status).toBe(200);
});

test('get txs returns 404 when not tracked', async () => {
  const r = await request(app).get('/api/addresses/unknown/txs');
  expect(r.status).toBe(404);
});
