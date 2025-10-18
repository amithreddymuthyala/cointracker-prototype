const express = require('express');
const router = express.Router();
router.use('/addresses', require('./addresses'));
router.use('/sync', require('./sync'));
router.get('/health', (req, res) => res.json({ status: 'ok' }));
module.exports = router;
