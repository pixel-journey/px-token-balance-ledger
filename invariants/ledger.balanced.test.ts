import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createLedger,
  isBalanced,
  issueTo,
  open,
  openAccountCount,
  sumBalances,
  transfer,
} from "./ledger.ts";

describe("isBalanced / openAccountCount", () => {
  it("holds after issue and peer transfer", () => {
    let ledger = createLedger("PXJ", 4, 1_000_000n, "issuer");
    ledger = open(ledger, "alice");
    ledger = open(ledger, "bob");
    assert.equal(openAccountCount(ledger), 2);
    ledger = issueTo(ledger, "issuer", "alice", 500n);
    assert.equal(sumBalances(ledger), 500n);
    assert.equal(isBalanced(ledger), true);
    ledger = transfer(ledger, "alice", "bob", 200n);
    assert.equal(isBalanced(ledger), true);
    assert.equal(sumBalances(ledger), ledger.supply);
  });
});
