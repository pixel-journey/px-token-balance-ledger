/**
 * Educational eosio.token action shapes for session.transact.
 * Does not mutate the pure ledger and does not broadcast.
 * Quantity strings use the token precision (lab default 8 for PXJ/WAX-style).
 * Memo limit is **UTF-8 bytes** (chain rule), not JavaScript string length.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const SYMBOL = /^[A-Z]{1,7}$/;
const KEY_SHAPED = /PVT_|BEGIN (EC |RSA )?PRIVATE KEY|"5[HJK][1-9A-HJ-NP-Za-km-z]{49}"/i;

export const MEMO_MAX_UTF8_BYTES = 256;

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

/** Count UTF-8 bytes the way the chain does for memo fields. */
export function utf8ByteLength(s: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(s).length;
  }
  // Fallback without TextEncoder (rare in modern runtimes)
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c <= 0x7f) n += 1;
    else if (c <= 0x7ff) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff) {
      n += 4;
      i++;
    } else n += 3;
  }
  return n;
}

function checkMemo(memo: string): { ok: true } | { ok: false; reason: string } {
  if (utf8ByteLength(memo) > MEMO_MAX_UTF8_BYTES) {
    return fail(`memo must be ≤ ${MEMO_MAX_UTF8_BYTES} UTF-8 bytes`);
  }
  if (KEY_SHAPED.test(memo)) return fail("memo must not look like a private key");
  return { ok: true };
}

export function formatQuantity(amount: bigint, precision: number, symbol: string): string {
  if (precision < 0 || precision > 18) throw new Error("bad precision");
  if (amount < 0n) throw new Error("negative amount");
  const neg = "";
  const s = amount.toString();
  if (precision === 0) return `${s} ${symbol}`;
  const pad = s.padStart(precision + 1, "0");
  const whole = pad.slice(0, -precision);
  const frac = pad.slice(-precision);
  return `${neg}${whole}.${frac} ${symbol}`;
}

export function parseQuantity(
  quantity: string,
  expectedSymbol: string,
  precision: number
): { ok: false; reason: string } | { ok: true; amount: bigint } {
  const m = quantity.trim().match(/^(\d+)(?:\.(\d+))?\s+([A-Z]{1,7})$/);
  if (!m) return fail("quantity must look like \"1.00000000 SYMBOL\"");
  const sym = m[3]!;
  if (sym !== expectedSymbol) return fail(`symbol must be ${expectedSymbol}`);
  const frac = m[2] ?? "";
  if (frac.length !== precision) {
    return fail(`fractional digits must be exactly ${precision}`);
  }
  const digits = `${m[1]}${frac}`;
  try {
    return { ok: true, amount: BigInt(digits) };
  } catch {
    return fail("invalid amount");
  }
}

/** eosio.token::create — issuer + maximum_supply only. */
export function buildCreateAction(input: {
  tokenContract?: string;
  issuer: string;
  maximumSupply: string;
  symbol: string;
  precision: number;
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const contract = input.tokenContract ?? "eosio.token";
  if (!NAME.test(contract) || !NAME.test(input.issuer)) return fail("bad name");
  if (!SYMBOL.test(input.symbol)) return fail("bad symbol");
  if (!Number.isInteger(input.precision) || input.precision < 0 || input.precision > 18) {
    return fail("precision must be 0..18");
  }
  const parsed = parseQuantity(input.maximumSupply, input.symbol, input.precision);
  if (!parsed.ok) return parsed;
  if (parsed.amount === 0n) return fail("maximum_supply must be positive");

  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: contract,
        name: "create",
        authorization: [{ actor: contract, permission: input.authPermission ?? "active" }],
        data: {
          issuer: input.issuer,
          maximum_supply: input.maximumSupply,
        },
      },
    ],
  };
}

/** eosio.token::issue — to issuer by convention in many deployments; amount raises supply. */
export function buildIssueAction(input: {
  tokenContract?: string;
  issuer: string;
  quantity: string;
  symbol: string;
  precision: number;
  memo?: string;
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const contract = input.tokenContract ?? "eosio.token";
  if (!NAME.test(contract) || !NAME.test(input.issuer)) return fail("bad name");
  const parsed = parseQuantity(input.quantity, input.symbol, input.precision);
  if (!parsed.ok) return parsed;
  if (parsed.amount === 0n) return fail("issue quantity must be positive");
  const memo = input.memo ?? "";
  const memoOk = checkMemo(memo);
  if (!memoOk.ok) return memoOk;

  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: contract,
        name: "issue",
        authorization: [{ actor: input.issuer, permission: input.authPermission ?? "active" }],
        data: {
          to: input.issuer,
          quantity: input.quantity,
          memo,
        },
      },
    ],
  };
}

/** eosio.token::transfer */
export function buildTransferAction(input: {
  tokenContract?: string;
  from: string;
  to: string;
  quantity: string;
  symbol: string;
  precision: number;
  memo?: string;
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const contract = input.tokenContract ?? "eosio.token";
  if (!NAME.test(contract) || !NAME.test(input.from) || !NAME.test(input.to)) {
    return fail("bad name");
  }
  if (input.from === input.to) return fail("refuses self-transfer");
  const parsed = parseQuantity(input.quantity, input.symbol, input.precision);
  if (!parsed.ok) return parsed;
  if (parsed.amount === 0n) return fail("transfer quantity must be positive");
  const memo = input.memo ?? "";
  const memoOk = checkMemo(memo);
  if (!memoOk.ok) return memoOk;

  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: contract,
        name: "transfer",
        authorization: [{ actor: input.from, permission: input.authPermission ?? "active" }],
        data: {
          from: input.from,
          to: input.to,
          quantity: input.quantity,
          memo,
        },
      },
    ],
  };
}

/** eosio.token::retire — burns from issuer balance in classic shape. */
export function buildRetireAction(input: {
  tokenContract?: string;
  issuer: string;
  quantity: string;
  symbol: string;
  precision: number;
  memo?: string;
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const contract = input.tokenContract ?? "eosio.token";
  if (!NAME.test(contract) || !NAME.test(input.issuer)) return fail("bad name");
  const parsed = parseQuantity(input.quantity, input.symbol, input.precision);
  if (!parsed.ok) return parsed;
  if (parsed.amount === 0n) return fail("retire quantity must be positive");
  const memo = input.memo ?? "";
  const memoOk = checkMemo(memo);
  if (!memoOk.ok) return memoOk;

  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: contract,
        name: "retire",
        authorization: [{ actor: input.issuer, permission: input.authPermission ?? "active" }],
        data: {
          quantity: input.quantity,
          memo,
        },
      },
    ],
  };
}
