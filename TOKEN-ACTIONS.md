# eosio.token action builders

> **Trust:** `educational-reference`. `invariants/tokenActions.ts` builds unsigned actions only.

The pure ledger (`createLedger` / `issueTo` / `transfer` / `retireFrom`) teaches **conservation**. These builders teach the **wire shape** a wallet submits.

| Action | Authorization (lab) | Notes |
| --- | --- | --- |
| `create` | token contract `active` | `issuer` + `maximum_supply` |
| `issue` | issuer `active` | Raises supply; classic `to` = issuer |
| `transfer` | `from` | Refuses self-transfer; memo ≤ **256 UTF-8 bytes**; no key-shaped memo |
| `retire` | issuer | Burns from circulating supply |

Precision must match the symbol (WAX/PXJ lab uses **8** fractional digits).

## Memo = UTF-8 bytes

`utf8ByteLength` counts bytes the way the chain does. A string of 130 `é` characters has JS length 130 but **260** UTF-8 bytes and is refused. Checking `memo.length` alone is a common UI bug.

## Host submit

```ts
import { buildTransferAction } from "./invariants/tokenActions";

const built = buildTransferAction({
  from: "alice",
  to: "bob",
  quantity: "1.00000000 WAX",
  symbol: "WAX",
  precision: 8,
  memo: "",
});
if (!built.ok) throw new Error(built.reason);
await session.transact({ actions: built.actions });
```

Before transfer, re-check the spendable balance with **chain** `get_currency_balance` on the same origin you use for TAPOS — not only Light API ([LIGHT-API.md](LIGHT-API.md)).

## What this page will not claim

- That `eosio.token` on WAX mainnet accepts a new `create` from arbitrary accounts (it does not).
- A broadcast from this repository.
- That JS string length equals UTF-8 byte length (it does not; the lab now byte-counts).

Official reference: Antelope `eosio.token` ABI / [WAX docs](https://docs.wax.io/).
