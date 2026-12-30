/**
 * Educational eosio.token open / close shapes.
 * Does not broadcast. Does not read balances.
 *
 * close is refused unless the host asserts the row balance is zero.
 * open pays RAM; ram_payer must be a name, not a key.
 */

import type { ChainAction } from "./tokenActions";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const SYMBOL = /^[A-Z]{1,7}$/;
const KEY =
  /PVT_|BEGIN (EC |RSA )?PRIVATE KEY|^5[HJK][1-9A-HJ-NP-Za-km-z]{49}$/i;

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

export function buildOpenAction(input: {
  tokenContract?: string;
  owner: string;
  symbol: string;
  ramPayer: string;
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const contract = input.tokenContract ?? "eosio.token";
  if (!NAME.test(contract) || !NAME.test(input.owner) || !NAME.test(input.ramPayer)) {
    return fail("owner, ram_payer, and token contract must be Antelope names");
  }
  if (!SYMBOL.test(input.symbol)) return fail("symbol must be 1-7 uppercase letters");
  if (KEY.test(input.ramPayer) || KEY.test(input.owner)) {
    return fail("refuses key-shaped account names");
  }
  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: contract,
        name: "open",
        authorization: [
          { actor: input.ramPayer, permission: input.authPermission ?? "active" },
        ],
        data: {
          owner: input.owner,
          symbol: input.symbol,
          ram_payer: input.ramPayer,
        },
      },
    ],
  };
}

export function buildCloseAction(input: {
  tokenContract?: string;
  owner: string;
  symbol: string;
  /** Host read: accounts row balance is exactly zero. */
  balanceIsZero: boolean;
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const contract = input.tokenContract ?? "eosio.token";
  if (!NAME.test(contract) || !NAME.test(input.owner)) return fail("bad name");
  if (!SYMBOL.test(input.symbol)) return fail("bad symbol");
  if (!input.balanceIsZero) {
    return fail("close refused unless the host asserts balance is zero");
  }
  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: contract,
        name: "close",
        authorization: [
          { actor: input.owner, permission: input.authPermission ?? "active" },
        ],
        data: {
          owner: input.owner,
          symbol: input.symbol,
        },
      },
    ],
  };
}

/** Closing a positive balance is how people think RAM was freed when it was not. */
export function closeRequiresZeroBalance(): true {
  return true;
}
