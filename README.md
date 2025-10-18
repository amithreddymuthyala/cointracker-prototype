# CoinTracker Prototype (Fixed: JSON Persistence + Tests)

This is a small, human-written prototype that satisfies the CoinTracker assignment:

- Add/Remove bitcoin addresses
- Synchronize wallet transactions for tracked addresses
- Retrieve current balances and transactions for each address
- **No native deps** (runs on Node 18–22) using JSON persistence
- **Complete tests** with Jest + Supertest (coverage enabled)
- Deterministic mock for Blockchair to keep tests and local dev stable

## Quickstart
```bash
npm install
# default uses MOCK_BLOCKCHAIR=1 (deterministic data)
npm test
npm start
# API base: http://localhost:3000/api
```

## API
- `POST /api/addresses` { "address": "bc1..." } → add address
- `DELETE /api/addresses/:address` → remove address
- `GET /api/addresses` → list tracked addresses with live (mocked) balances
- `POST /api/sync/:address` → sync recent transactions to local store
- `GET /api/addresses/:address/txs` → list stored transactions
- `GET /api/health` → liveness

## 🧪 API Examples

```bash
# Add address
curl -X POST http://localhost:3000/api/addresses   -H "Content-Type: application/json"   -d '{"address": "bc1qexample0001"}'

# Sync address
curl -X POST http://localhost:3000/api/sync/bc1qexample0001

# List transactions
curl http://localhost:3000/api/addresses/bc1qexample0001/txs

# Remove address
curl -X DELETE http://localhost:3000/api/addresses/bc1qexample0001
```

## Design Decisions
- **Storage**: `data.json` persisted via `fs/promises`
- **Sync**: `services/blockchair.js` uses a mock when `MOCK_BLOCKCHAIR=1` and calls Blockchair when `=0`.
- **Tests**: All external I/O is mocked; routes tested via Supertest. Coverage enabled.

## Real API mode (optional)
To hit live Blockchair endpoints:
```bash
# in .env
MOCK_BLOCKCHAIR=0
BLOCKCHAIR_API_BASE=https://api.blockchair.com
npm start
```
