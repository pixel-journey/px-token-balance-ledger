# Token balance ledger (open / issue / transfer / retire / close)

Educational eosio.token-style book with **conservation** `sum(balances) === supply` after every success. PXJ taught at precision **8**. Pure TypeScript — no wasm, no chain auth.

Sixty-four emoji fit in a memo. They are `128` JavaScript characters and `256` UTF-8 bytes. Sixty-five emoji are `260` bytes and are refused. [SIXTY-FOUR.md](SIXTY-FOUR.md).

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


## C++ Smart Contract (`contracts/src/px_token_ledger.cpp`)

This repository now includes a compiling Antelope / WAX C++17 contract (`px_token_ledger`) built deterministically in CI via `waxteam/cdt:v5.0.3wax02-v4.1.0`.

- **Status**: Educational example — not deployed on WAX mainnet and not audited.
- **WAX primitive first**: For real fungible tokens on WAX, deploy or use the battle-tested `eosio.token` reference contract rather than rolling custom token accounting.

### Actions & Invariants

| Action | Auth | What it teaches |
| --- | --- | --- |
| `create(issuer, maximum_supply)` | `get_self()` | Scopes `stat` table by `symbol_code`; locks precision and hard cap |
| `issue(to, quantity, memo)` | `issuer` | Issues only to `issuer`; checks `quantity <= max_supply - supply` (overflow-safe subtraction) |
| `retire(quantity, memo)` | `issuer` | Burns from `issuer` balance and decreases `supply` atomically |
| `transfer(from, to, quantity, memo)` | `from` | Calls `require_recipient(from)` and `require_recipient(to)`; preserves `sum(balances) == supply` |
| `open(owner, symbol, ram_payer)` | `ram_payer` | Pre-allocates a zero-balance row so later transfers do not charge RAM to the sender |
| `close(owner, symbol)` | `owner` | Reclaims RAM only when `balance.amount == 0` |

### Common Misconceptions

- **"A zero balance deletes the RAM row automatically."** False. Sending your full balance leaves a `0.00000000` row in `accounts`. You must call `close` to reclaim that RAM.
- **"Adding `supply + quantity <= max_supply` is safe."** Prefer `quantity.amount <= st.max_supply.amount - st.supply.amount` so intermediate addition cannot overflow `int64_t`.
- **"Transfers automatically run code on the receiver."** Only because `transfer` calls `require_recipient(to)`, which dispatches `[[eosio::on_notify]]` handlers.

### Security & Risks

- **RAM payer griefing**: In `transfer`, `from` pays RAM when creating a brand-new row for `to`. Contracts that distribute tokens to arbitrary users should require `open` or account for RAM cost.
- **Precision mismatch**: Every action validates `quantity.symbol == st.supply.symbol` so an 8-decimal symbol cannot be confused with a 4-decimal symbol of the same ticker.

### Read More

- [WAX Developer Docs — Smart Contracts](https://docs.wax.io/build/dapp-development/smart-contract-quickstart/)
- [Antelope CDT & Multi-Index Tables](https://docs.antelope.io/)
