require('dotenv').config();
const db = require('./db');
const { getAddressSummary } = require('./services/blockchair');

async function list() {
  const addrs = await db.listAddresses();
  console.log(JSON.stringify(addrs, null, 2));
}

async function syncAll() {
  const addrs = await db.listAddresses();
  for (const a of addrs) {
    const sum = await getAddressSummary(a.address);
    for (const t of sum.txs) {
      await db.upsertTransaction({ txid: t.txid, address: a.address, value_satoshi: t.value_satoshi, block_time: t.time, direction: t.direction });
    }
    await db.setLastSynced(a.address, new Date().toISOString());
    console.log(`synced ${a.address} (${sum.txs.length} txs)`);
  }
}

const cmd = process.argv[2];
if (cmd === 'list') list();
else if (cmd === 'sync') syncAll();
else console.log('Usage: node src/cli.js [list|sync]');
