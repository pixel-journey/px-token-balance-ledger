import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildCloseAction,
  buildOpenAction,
  closeRequiresZeroBalance,
} from "./openClose.ts";

describe("openClose", () => {
  it("opens with a ram payer and refuses close on a non-zero balance", () => {
    const open = buildOpenAction({
      owner: "alice",
      symbol: "WAX",
      ramPayer: "alice",
    });
    assert.equal(open.ok, true);
    if (open.ok) {
      assert.equal(open.actions[0].name, "open");
      assert.equal(open.executed, false);
    }

    assert.equal(
      buildCloseAction({
        owner: "alice",
        symbol: "WAX",
        balanceIsZero: false,
      }).ok
    , false);

    const close = buildCloseAction({
      owner: "alice",
      symbol: "WAX",
      balanceIsZero: true,
    });
    assert.equal(close.ok, true);
    if (close.ok) assert.equal(close.actions[0].name, "close");
    assert.equal(closeRequiresZeroBalance(), true);
  });
});
