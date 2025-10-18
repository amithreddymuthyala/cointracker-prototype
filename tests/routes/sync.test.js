process.env.MOCK_BLOCKCHAIR = '1';
const app = require('../../src/server');
const request = require('supertest');

test('sync inserts txs', async () => {
  await request(app).post('/api/addresses').send({ address: 'bc1qsync123' });
  const res = await request(app).post('/api/sync/bc1qsync123');
  expect(res.status).toBe(200);
  expect(res.body.tx_count).toBeGreaterThan(0);
  const txs = await request(app).get('/api/addresses/bc1qsync123/txs');
  expect(txs.status).toBe(200);
  expect(txs.body.txs.length).toBeGreaterThan(0);
});
