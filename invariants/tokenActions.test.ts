import { describe, expect, it } from "vitest";
import {
  buildCreateAction,
  buildIssueAction,
  buildRetireAction,
  buildTransferAction,
  formatQuantity,
  parseQuantity,
  utf8ByteLength,
} from "./tokenActions";

describe("tokenActions", () => {
  it("builds create/issue/transfer/retire and refuses bad cases", () => {
    expect(formatQuantity(1_00000000n, 8, "PXJ")).toBe("1.00000000 PXJ");
    expect(parseQuantity("1.00000000 PXJ", "PXJ", 8).ok).toBe(true);

    const create = buildCreateAction({
      issuer: "alice",
      maximumSupply: "1000000000.00000000 PXJ",
      symbol: "PXJ",
      precision: 8,
    });
    expect(create.ok).toBe(true);
    if (create.ok) {
      expect(create.executed).toBe(false);
      expect(create.actions[0]!.name).toBe("create");
    }

    const issue = buildIssueAction({
      issuer: "alice",
      quantity: "10.00000000 PXJ",
      symbol: "PXJ",
      precision: 8,
    });
    expect(issue.ok).toBe(true);

    const xfer = buildTransferAction({
      from: "alice",
      to: "bob",
      quantity: "1.00000000 PXJ",
      symbol: "PXJ",
      precision: 8,
      memo: "hi",
    });
    expect(xfer.ok).toBe(true);

    expect(
      buildTransferAction({
        from: "alice",
        to: "alice",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
      }).ok
    ).toBe(false);

    expect(
      buildTransferAction({
        from: "alice",
        to: "bob",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
        memo: "PVT_K1_EXAMPLE",
      }).ok
    ).toBe(false);

    // 100 é characters: JS length 100, UTF-8 200 bytes — still under 256
    const hundredE = "é".repeat(100);
    expect(utf8ByteLength(hundredE)).toBe(200);
    expect(
      buildTransferAction({
        from: "alice",
        to: "bob",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
        memo: hundredE,
      }).ok
    ).toBe(true);

    // 130 é: JS length 130, UTF-8 260 bytes — over chain limit
    const over = "é".repeat(130);
    expect(utf8ByteLength(over)).toBe(260);
    expect(
      buildTransferAction({
        from: "alice",
        to: "bob",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
        memo: over,
      }).ok
    ).toBe(false);

    expect(
      buildRetireAction({
        issuer: "alice",
        quantity: "1.00000000 PXJ",
        symbol: "PXJ",
        precision: 8,
      }).ok
    ).toBe(true);
  });
});
