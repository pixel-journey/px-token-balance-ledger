# open and close

> **Trust:** `educational-reference`. `invariants/openClose.ts` does not broadcast.

| Action | When | Refuse |
| --- | --- | --- |
| `open` | First time an account needs a zero row for a symbol | Key-shaped names |
| `close` | Host asserts the **accounts** balance is **0** | Non-zero balance |

`open` spends the `ram_payer`'s RAM. `close` is how that RAM can come back — only after the balance is gone (transfer or retire first).

```ts
const opened = buildOpenAction({ owner: "alice", symbol: "WAX", ramPayer: "alice" });
const closed = buildCloseAction({
  owner: "alice",
  symbol: "WAX",
  balanceIsZero: true, // from chain get_currency_balance, not Light API alone
});
```

Re-read spendable balance on the **chain** family before you claim zero — [LIGHT-API.md](LIGHT-API.md).

## What this page will not claim

- That WAX `eosio.token` lets arbitrary users `create` a new symbol.
- A live balance read.
- A broadcast from this repository.
