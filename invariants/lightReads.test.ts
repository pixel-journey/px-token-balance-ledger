import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LIGHT_EXAMPLE_ORIGIN,
  buildBalances,
  buildTokenBalance,
  refusesAccountDump,
  refusesBatch,
  refusesKeyLookup,
} from "./lightReads.ts";

describe("light API reads", () => {
  it("builds one WAX balance path and refuses the wide calls", () => {
    const all = buildBalances(LIGHT_EXAMPLE_ORIGIN, "eosio");
    assert.equal(all.ok, true);
    if (all.ok) {
      assert.equal(all.request.executed, false);
      assert.equal(all.request.url, "https://lightapi.eosamsterdam.net/api/balances/wax/eosio");
    }

    const one = buildTokenBalance(LIGHT_EXAMPLE_ORIGIN, "eosio", "eosio.token", "WAX");
    assert.equal(one.ok, true);
    if (one.ok) {
      assert.equal(
        one.request.url,
        "https://lightapi.eosamsterdam.net/api/tokenbalance/wax/eosio/eosio.token/WAX"
      );
    }

    assert.equal(buildBalances(LIGHT_EXAMPLE_ORIGIN, "eosio", "eos").ok, false);
    assert.equal(buildTokenBalance(LIGHT_EXAMPLE_ORIGIN, "eosio", "eosio.token", "wax").ok, false);
    assert.equal(refusesAccountDump(), true);
    assert.equal(refusesKeyLookup(), true);
    assert.equal(refusesBatch(100), true);
    assert.equal(refusesBatch(1), false);
  });
});
