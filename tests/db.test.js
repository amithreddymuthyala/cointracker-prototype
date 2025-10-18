const fs = require('fs');
const path = require('path');
process.env.DATA_FILE = path.join(__dirname, 'tmp-data.json');
const db = require('../src/db');

afterEach(() => { try { fs.unlinkSync(process.env.DATA_FILE); } catch(_){} });

test('add/list/remove address', async () => {
  await db.addAddress('addr1');
  await db.addAddress('addr2');
  const list = await db.listAddresses();
  expect(list.map(a=>a.address)).toEqual(expect.arrayContaining(['addr1','addr2']));
  await db.removeAddress('addr1');
  const list2 = await db.listAddresses();
  expect(list2.map(a=>a.address)).toEqual(expect.arrayContaining(['addr2']));
  expect(list2.map(a=>a.address)).not.toEqual(expect.arrayContaining(['addr1']));
});

test('transactions upsert + query', async () => {
  await db.addAddress('addr1');
  await db.upsertTransaction({ txid: 't1', address:'addr1', value_satoshi: 10, block_time: '2024-01-01T00:00:00Z', direction:'incoming' });
  await db.upsertTransaction({ txid: 't1', address:'addr1', value_satoshi: 10, block_time: '2024-01-01T00:00:00Z', direction:'incoming' });
  const txs = await db.getTransactionsForAddress('addr1');
  expect(txs.length).toBe(1);
});
