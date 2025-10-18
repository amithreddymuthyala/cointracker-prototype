process.env.MOCK_BLOCKCHAIR = '1';
const { getAddressSummary } = require('../../src/services/blockchair');

test('mock summary is deterministic', async () => {
  const s1 = await getAddressSummary('addrX');
  const s2 = await getAddressSummary('addrX');
  expect(s1.balance_satoshi).toBe(s2.balance_satoshi);
  expect(s1.txs.length).toBe(s2.txs.length);
});
