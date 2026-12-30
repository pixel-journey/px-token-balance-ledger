import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildTransferAction, utf8ByteLength } from "./tokenActions.ts";

const EMOJI = "😀";

function transfer(memo: string) {
  return buildTransferAction({
    from: "alice",
    to: "bob",
    quantity: "1.00000000 PXJ",
    symbol: "PXJ",
    precision: 8,
    memo,
  });
}

describe("64 emoji fit and 65 do not", () => {
  it("counts UTF-8 bytes, not JavaScript length", () => {
    const sixtyFour = EMOJI.repeat(64);
    const sixtyFive = EMOJI.repeat(65);
    assert.equal(sixtyFour.length, 128);
    assert.equal(utf8ByteLength(sixtyFour), 256);
    assert.equal(transfer(sixtyFour).ok, true);
    assert.equal(sixtyFive.length, 130);
    assert.equal(utf8ByteLength(sixtyFive), 260);
    assert.equal(transfer(sixtyFive).ok, false);
  });
});
