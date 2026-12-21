/**
 * Prices for the paywall preview (Dhruv, 2026-12-20, pricing study). Not in
 * content/ on purpose: content holds entitlements only. Nothing here charges.
 */
export type Region = "IN" | "INTL";
export type Tier = "basic" | "premium";

interface Price {
  monthly: number;
  yearly: number;
}
export const PRICES: Record<Region, { currency: string; regular: Record<Tier, Price>; founding: Record<Tier, Price> }> = {
  IN: {
    currency: "₹",
    regular: { basic: { monthly: 199, yearly: 1499 }, premium: { monthly: 299, yearly: 2499 } },
    founding: { basic: { monthly: 149, yearly: 999 }, premium: { monthly: 189, yearly: 1599 } },
  },
  INTL: {
    currency: "$",
    regular: { basic: { monthly: 9.99, yearly: 59.99 }, premium: { monthly: 12.99, yearly: 79.99 } },
    founding: { basic: { monthly: 7.99, yearly: 44.99 }, premium: { monthly: 8.99, yearly: 49.99 } },
  },
};

export function guessRegion(): Region {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz === "Asia/Kolkata" || tz === "Asia/Calcutta" ? "IN" : "INTL";
  } catch {
    return "INTL";
  }
}

export function money(region: Region, n: number) {
  const c = PRICES[region].currency;
  return region === "IN" ? `${c}${n.toLocaleString("en-IN")}` : `${c}${n.toFixed(2)}`;
}
