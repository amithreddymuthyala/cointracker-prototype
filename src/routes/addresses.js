const express = require('express');
const router = express.Router();
const db = require('../db');
const { getAddressSummary } = require('../services/blockchair');

router.post('/', async (req, res) => {
  const { address } = req.body || {};
  if (!address) return res.status(400).json({ error: 'address is required' });
  const got = await db.getAddress(address);
  if (got) return res.status(409).json({ error: 'address already exists' });
  await db.addAddress(address);
  res.status(201).json({ address });
});

router.delete('/:address', async (req, res) => {
  const address = req.params.address;
  const r = await db.removeAddress(address);
  if (!r.removed) return res.status(404).json({ error: 'not found' });
  res.json({ removed: address });
});

router.get('/', async (_req, res) => {
  const addrs = await db.listAddresses();
  const out = [];
  for (const a of addrs) {
    try {
      const sum = await getAddressSummary(a.address);
      out.push({ address: a.address, balance_satoshi: sum.balance_satoshi, last_synced_at: a.last_synced_at });
    } catch (e) {
      out.push({ address: a.address, balance_satoshi: null, last_synced_at: a.last_synced_at, error: e.message });
    }
  }
  res.json(out);
});

router.get('/:address/txs', async (req, res) => {
  const address = req.params.address;
  const got = await db.getAddress(address);
  if (!got) return res.status(404).json({ error: 'address not tracked' });
  const txs = await db.getTransactionsForAddress(address);
  res.json({ address, txs });
});

module.exports = router;
