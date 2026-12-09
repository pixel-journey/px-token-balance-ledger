import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createLedger,
  isBalanced,
  isZeroSupply,
  issueTo,
  open,
} from "./ledger.ts";

describe("isZeroSupply", () => {
  it("is true until issueTo raises supply", () => {
    let ledger = createLedger("PXJ", 4, 1_000n, "issuer");
    assert.equal(isZeroSupply(ledger), true);
    ledger = open(ledger, "alice");
    assert.equal(isZeroSupply(ledger), true);
    assert.equal(isBalanced(ledger), true);
    ledger = issueTo(ledger, "issuer", "alice", 10n);
    assert.equal(isZeroSupply(ledger), false);
    assert.equal(isBalanced(ledger), true);
  });
});
