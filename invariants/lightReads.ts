/**
 * Unsent EOSIO Light API reads for WAX token balances.
 * Paths follow https://github.com/cc32d9/eosio_light_api (HTTP section).
 * This file does not open a socket.
 *
 * Example host https://lightapi.eosamsterdam.net is a public host named by
 * that project. It is not a promise that it is up.
 *
 * Light API can lag the chain. Before you sign a transfer, re-read that one
 * symbol with chain get_currency_balance. This file does not build that POST.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export const LIGHT_EXAMPLE_ORIGIN = "https://lightapi.eosamsterdam.net";

export type LightRead = {
  method: "GET";
  url: string;
  executed: false;
  family: "light";
  why: string;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

function originOk(origin: string): { ok: false; reason: string } | { ok: true; base: URL } {
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return fail("origin must be an https URL");
  }
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
    return fail("origin must be https with no path, query, user, or hash");
  }
  return { ok: true, base };
}

function accountOk(account: string): { ok: false; reason: string } | { ok: true } {
  if (!NAME.test(account)) return fail("account must be an Antelope name");
  return { ok: true };
}

/** This lab only builds WAX paths so a UI cannot query eos by accident. */
function chainOk(chain: string): { ok: false; reason: string } | { ok: true } {
  if (chain !== "wax") return fail("chain must be wax");
  return { ok: true };
}

/** All token rows the indexer has for one account. Can lag. */
export function buildBalances(
  origin: string,
  account: string,
  chain = "wax"
): { ok: false; reason: string } | { ok: true; request: LightRead } {
  const base = originOk(origin);
  if (!base.ok) return base;
  const who = accountOk(account);
  if (!who.ok) return who;
  const net = chainOk(chain);
  if (!net.ok) return net;
  return {
    ok: true,
    request: {
      method: "GET",
      url: new URL(`/api/balances/${chain}/${account}`, base.base).toString(),
      executed: false,
      family: "light",
      why: "Every indexed token balance for one account. Not a transfer amount. Re-read the symbol you will move on a chain node.",
    },
  };
}

/** One contract and one symbol. Still an indexer, not the token table. */
export function buildTokenBalance(
  origin: string,
  account: string,
  contract: string,
  symbol: string,
  chain = "wax"
): { ok: false; reason: string } | { ok: true; request: LightRead } {
  const base = originOk(origin);
  if (!base.ok) return base;
  const who = accountOk(account);
  if (!who.ok) return who;
  const code = accountOk(contract);
  if (!code.ok) return { ok: false, reason: "contract must be an Antelope name" };
  const net = chainOk(chain);
  if (!net.ok) return net;
  if (!/^[A-Z]{1,7}$/.test(symbol)) return fail("symbol must be 1 to 7 uppercase letters");
  return {
    ok: true,
    request: {
      method: "GET",
      url: new URL(`/api/tokenbalance/${chain}/${account}/${contract}/${symbol}`, base.base).toString(),
      executed: false,
      family: "light",
      why: "One indexed balance. The chain call for the same fact is get_currency_balance. Use the chain call before a signed transfer.",
    },
  };
}

/**
 * Account dump including permissions. This lab refuses it.
 * A balance UI does not need the key set.
 */
export function refusesAccountDump(): true {
  return true;
}

/**
 * /api/key/{pubkey} returns accounts that use that key, up to 100.
 * This lab will not build it. A public page must not enumerate accounts from a key.
 */
export function refusesKeyLookup(): true {
  return true;
}

/** Websocket get_balances accepts up to 100 accounts. This lab builds one. */
export function refusesBatch(count: number): boolean {
  return count !== 1;
}
