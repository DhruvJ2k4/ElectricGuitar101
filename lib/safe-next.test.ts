import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it.each(["/today", "/lesson/L0-01-setup", "/paywall?from=lesson1", "/journey#c2"])("keeps the in-app path %s", (p) => {
    expect(safeNext(p)).toBe(p);
  });
  it.each([null, "", "today", "https://example.com", "//example.com", "/\\example.com", "/\t/example.com", "/\n/example.com", "javascript:alert(1)", "/..//example.com"])(
    "sends %j to Today",
    (p) => {
      expect(safeNext(p)).toBe("/today");
    },
  );
});
