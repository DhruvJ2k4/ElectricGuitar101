/**
 * Where to go after sign-in. Only paths inside this app: a link such as
 * "//example.com" also starts with "/", but the browser reads it as another site.
 */
export function safeNext(next: string | null, fallback = "/today"): string {
  if (!next?.startsWith("/")) return fallback;
  const base = "http://app.invalid";
  try {
    const url = new URL(next, base);
    const path = url.pathname + url.search + url.hash;
    // "/..//example.com" resolves to "//example.com", so check the result as well.
    return url.origin === base && !path.startsWith("//") ? path : fallback;
  } catch {
    return fallback;
  }
}
