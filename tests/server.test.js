process.env.MOCK_BLOCKCHAIR = '1';
const app = require('../src/server');
const request = require('supertest');

describe('server smoke', () => {
  it('health ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
