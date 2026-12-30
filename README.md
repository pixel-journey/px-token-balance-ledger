# Token balance ledger (open / issue / transfer / retire / close)

Educational eosio.token-style book with **conservation** `sum(balances) === supply` after every success. PXJ taught at precision **8**. Pure TypeScript — no wasm, no chain auth.

Unsent Light API reads are [LIGHT-API.md](LIGHT-API.md). One account, chain `wax` only. `/api/key` and the full account dump are refused. An indexer balance is not the number you sign a transfer against. Re-read that symbol with chain `get_currency_balance`.

Unsigned **create / issue / transfer / retire** action builders (for host `session.transact`) are [TOKEN-ACTIONS.md](TOKEN-ACTIONS.md) — self-transfer and key-shaped memos refused. **open / close** (close only when the host asserts a zero balance) are [OPEN-CLOSE.md](OPEN-CLOSE.md).

| Doc | Role |
| --- | --- |
| [EDUCATION.md](EDUCATION.md) | Beginner → masterclass |
| [LIGHT-API.md](LIGHT-API.md) | How to read a balance, and what not to call |
| [TOKEN-ACTIONS.md](TOKEN-ACTIONS.md) | Wire shapes for wallet submit |
| [OPEN-CLOSE.md](OPEN-CLOSE.md) | RAM row open; close only at zero |
| [WORKED-EXAMPLES.md](WORKED-EXAMPLES.md) | Lifecycle tables |
| [TIPS.md](TIPS.md) | Integer units and product boundaries |
| [SECURITY.md](SECURITY.md) | Closed vs production gaps |
| [SOURCES.md](SOURCES.md) | eosio.token + related labs |

```bash
npm test
```

MIT — Pixel Journey
