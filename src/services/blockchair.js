const fetch = require('node-fetch');

const MOCK = String(process.env.MOCK_BLOCKCHAIR || '1') === '1';
const BASE = process.env.BLOCKCHAIR_API_BASE || 'https://api.blockchair.com';

// Deterministic mock based on address string
function hashLike(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

function mockSummary(address) {
  const seed = hashLike(address);
  const balance = (seed % 10) * 10000; // satoshis
  const txCount = (seed % 5) + 1;
  const now = Date.now();
  const txs = Array.from({ length: txCount }).map((_, i) => ({
    txid: `${address.slice(0,6)}-${seed.toString(16)}-${i}`,
    value_satoshi: ((seed >> (i+1)) % 2 ? balance/txCount : 0),
    time: new Date(now - i*60000).toISOString(),
    direction: ((seed >> (i+1)) % 2 ? 'incoming' : 'outgoing')
  }));
  return { balance_satoshi: balance, txs };
}

async function getAddressSummary(address) {
  if (MOCK) return mockSummary(address);
  // Best-effort: fetch dashboard and adapt a minimal shape
  const url = `${BASE}/bitcoin/dashboards/address/${encodeURIComponent(address)}?limit=50`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Blockchair ${res.status}`);
  const body = await res.json();
  const key = Object.keys(body.data)[0];
  const dash = body.data[key];
  const balance = dash.address?.balance || 0;
  const txids = dash.transactions || [];
  const txs = txids.slice(0,10).map((txid, i) => ({
    txid, value_satoshi: 0, time: null, direction: 'unknown'
  }));
  return { balance_satoshi: balance, txs };
}

module.exports = { getAddressSummary };
