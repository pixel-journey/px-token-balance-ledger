# Reading a token balance

> **Trust:** `educational-reference`. `invariants/lightReads.ts` builds the URL and does not send it. The ledger functions in this repo still do not call a host.

This course is conservation of a book you already hold. A product still has to **read** a balance. There are two different reads. They are not substitutes at the moment you sign.

| Need | Call | Why |
| --- | --- | --- |
| Every token the indexer knows for one account | Light API `GET /api/balances/wax/<account>` | One round trip. Can lag. |
| One contract and one symbol from that indexer | `GET /api/tokenbalance/wax/<account>/<contract>/<symbol>` | Still an indexer. |
| The balance you are about to transfer | Chain `POST /v1/chain/get_currency_balance` | The token contract's table, via a chain node. |

Paths are the HTTP section of [cc32d9/eosio_light_api](https://github.com/cc32d9/eosio_light_api). The example host `https://lightapi.eosamsterdam.net` is the public host that project names for most chains. It is not a promise that it is up. Put it on its own failover list. A chain RPC will not answer `/api/balances`.

Locked, unsent:

```http
GET https://lightapi.eosamsterdam.net/api/balances/wax/eosio
GET https://lightapi.eosamsterdam.net/api/tokenbalance/wax/eosio/eosio.token/WAX
```

## What this lab refuses to build

| Shape | Why |
| --- | --- |
| `chain` other than `wax` | A WAX screen must not query `eos` by a default slip. |
| Symbol that is not 1–7 uppercase letters | `wax` is refused. `WAX` is the symbol. |
| `/api/account/...` | That payload includes permissions. A balance widget does not need the key set. `refusesAccountDump` is true. |
| `/api/key/<pubkey>` | The upstream API returns accounts that use that key, up to 100. A public page must not enumerate them. `refusesKeyLookup` is true. |
| A batch of 100 accounts | The websocket method allows it. `refusesBatch(100)` is true. This lab builds one account. |

## How this sits next to the ledger

1. Show the Light API snapshot so a wallet can list PXJ, WAX, and other tokens.
2. Before `transfer`, re-read **that** symbol on a chain node. If the indexer is behind, the chain number is the one the contract will use.
3. The pure ledger in this repo checks conservation after a successful issue, transfer, retire, or close. It does not prove the chain row matches the indexer.
4. Precision for PXJ in this course is 8. Do not parse the display string with `Number`.

## Security

- No private key in the path.
- One request in flight. A 429 waits. A down Light API host does not mean "fall through to Hyperion and expect `/api/balances`."
- Do not poll every account in a collection.
- Show the origin. Let the user replace it.

## What to re-read

| Page | Why |
| --- | --- |
| [eosio_light_api HTTP section](https://github.com/cc32d9/eosio_light_api) | The path names |
| [WAX Chain API `get_currency_balance`](https://docs.wax.io/apis/chain-api.htm) | The pre-transfer read |
| [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover) | Family isolation and backoff |

## What this page will not claim

- That `lightapi.eosamsterdam.net` answered today.
- A live PXJ or WAX number.
- That an indexer row is safe to spend without a chain re-read.
