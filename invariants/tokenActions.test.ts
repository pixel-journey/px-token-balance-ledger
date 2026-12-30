import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildCreateAction,
  buildIssueAction,
  buildRetireAction,
  buildTransferAction,
  formatQuantity,
  parseQuantity,
  utf8ByteLength,
} from "./tokenActions.ts";

describe("tokenActions", () => {
  it("builds create/issue/transfer/retire and refuses bad cases", () => {
    assert.equal(formatQuantity(1_00000000n, 8, "PXJ"), "1.00000000 PXJ");
    assert.equal(parseQuantity("1.00000000 PXJ", "PXJ", 8).ok, true);

    const create = buildCreateAction({
      issuer: "alice",
      maximumSupply: "1000000000.00000000 PXJ",
      symbol: "PXJ",
      precision: 8,
    });
    assert.equal(create.ok, true);
    if (create.ok) {
      assert.equal(create.executed, false);
      assert.equal(create.actions[0]!.name, "create");
    }

    const issue = buildIssueAction({
      issuer: "alice",
      quantity: "10.00000000 PXJ",
      symbol: "PXJ",
      precision: 8,
    });
    assert.equal(issue.ok, true);

    const xfer = buildTransferAction({
      from: "alice",
      to: "bob",
      quantity: "1.00000000 PXJ",
      symbol: "PXJ",
      precision: 8,
      memo: "hi",
    });
    assert.equal(xfer.ok, true);

    assert.equal(
      buildTransferAction({
        from: "alice",
        to: "alice",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
      }).ok
    , false);

    assert.equal(
      buildTransferAction({
        from: "alice",
        to: "bob",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
        memo: "PVT_K1_EXAMPLE",
      }).ok
    , false);

    // 100 é characters: JS length 100, UTF-8 200 bytes — still under 256
    const hundredE = "é".repeat(100);
    assert.equal(utf8ByteLength(hundredE), 200);
    assert.equal(
      buildTransferAction({
        from: "alice",
        to: "bob",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
        memo: hundredE,
      }).ok
    , true);

    // 130 é: JS length 130, UTF-8 260 bytes — over chain limit
    const over = "é".repeat(130);
    assert.equal(utf8ByteLength(over), 260);
    assert.equal(
      buildTransferAction({
        from: "alice",
        to: "bob",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
        memo: over,
      }).ok
    , false);

    assert.equal(
      buildRetireAction({
        issuer: "alice",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
      }).ok
    , true);
  });
});
