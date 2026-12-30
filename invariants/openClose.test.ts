import { describe, expect, it } from "vitest";
import {
  buildCloseAction,
  buildOpenAction,
  closeRequiresZeroBalance,
} from "./openClose";

describe("openClose", () => {
  it("opens with a ram payer and refuses close on a non-zero balance", () => {
    const open = buildOpenAction({
      owner: "alice",
      symbol: "WAX",
      ramPayer: "alice",
    });
    expect(open.ok).toBe(true);
    if (open.ok) {
      expect(open.actions[0].name).toBe("open");
      expect(open.executed).toBe(false);
    }

    expect(
      buildCloseAction({
        owner: "alice",
        symbol: "WAX",
        balanceIsZero: false,
      }).ok
    ).toBe(false);

    const close = buildCloseAction({
      owner: "alice",
      symbol: "WAX",
      balanceIsZero: true,
    });
    expect(close.ok).toBe(true);
    if (close.ok) expect(close.actions[0].name).toBe("close");
    expect(closeRequiresZeroBalance()).toBe(true);
  });
});
