const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');

const DATA_FILE = process.env.DATA_FILE || path.join(process.cwd(), 'data.json');

function empty() {
  return { addresses: [], transactions: [] };
}

async function load() {
  try {
    const raw = await fsp.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (_) {
    return empty();
  }
}

async function save(data) {
  await fsp.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = {
  load, save,
  async addAddress(address) {
    const db = await load();
    if (db.addresses.find(a => a.address === address)) return { existed: true };
    db.addresses.push({ address, created_at: new Date().toISOString(), last_synced_at: null });
    await save(db);
    return { address };
  },
  async removeAddress(address) {
    const db = await load();
    db.transactions = db.transactions.filter(t => t.address !== address);
    const before = db.addresses.length;
    db.addresses = db.addresses.filter(a => a.address !== address);
    await save(db);
    return { removed: before !== db.addresses.length };
  },
  async listAddresses() {
    const db = await load();
    return db.addresses;
  },
  async getAddress(address) {
    const db = await load();
    return db.addresses.find(a => a.address === address) || null;
  },
  async upsertTransaction(tx) {
    const db = await load();
    const key = `${tx.txid}:${tx.address}`;
    if (!db.transactions.find(t => `${t.txid}:${t.address}` === key)) {
      db.transactions.push(tx);
      await save(db);
    }
  },
  async getTransactionsForAddress(address) {
    const db = await load();
    return db.transactions.filter(t => t.address === address).sort((a,b) => (b.block_time||'').localeCompare(a.block_time||''));
  },
  async setLastSynced(address, ts) {
    const db = await load();
    const a = db.addresses.find(a => a.address === address);
    if (a) { a.last_synced_at = ts; await save(db); }
  }
};
