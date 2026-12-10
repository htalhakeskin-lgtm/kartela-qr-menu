import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({ env: { BETTER_AUTH_SECRET: "x".repeat(32) } }));

const { signPrintToken, verifyPrintToken } = await import("./print-link");

describe("SCR-012: signed print link", () => {
  const now = new Date("2026-12-10T10:00:00Z");

  it("opens for its venue until it expires", () => {
    const token = signPrintToken("rakim", now);
    expect(verifyPrintToken("rakim", token, now)).toBe(true);
    expect(verifyPrintToken("rakim", token, new Date("2026-12-10T10:59:00Z"))).toBe(true);
    expect(verifyPrintToken("rakim", token, new Date("2026-12-10T11:01:00Z"))).toBe(false);
  });

  it("refuses another venue, a changed expiry and junk", () => {
    const token = signPrintToken("rakim", now);
    expect(verifyPrintToken("ornek", token, now)).toBe(false);
    const [expires, mac] = token.split(".");
    expect(verifyPrintToken("rakim", `${String(Number(expires) + 3600)}.${mac ?? ""}`, now)).toBe(
      false,
    );
    expect(verifyPrintToken("rakim", "", now)).toBe(false);
    expect(verifyPrintToken("rakim", "abc.def", now)).toBe(false);
  });
});
