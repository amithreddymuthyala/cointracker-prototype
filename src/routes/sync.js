const express = require('express');
const router = express.Router();
const db = require('../db');
const { getAddressSummary } = require('../services/blockchair');

router.post('/:address', async (req, res) => {
  const address = req.params.address;
  const exists = await db.getAddress(address);
  if (!exists) return res.status(404).json({ error: 'address not tracked' });

  const sum = await getAddressSummary(address);
  for (const t of sum.txs) {
    await db.upsertTransaction({
      txid: t.txid,
      address,
      value_satoshi: t.value_satoshi,
      block_time: t.time,
      direction: t.direction
    });
  }
  await db.setLastSynced(address, new Date().toISOString());
  res.json({ synced: address, tx_count: sum.txs.length, balance_satoshi: sum.balance_satoshi });
});

module.exports = router;
