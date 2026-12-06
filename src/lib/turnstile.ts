const PLACEHOLDER_MARKERS = [
  "placeholder",
  "changeme",
  "example",
  "dummy",
];

/**
 * Checks whether a Cloudflare Turnstile key is configured with a real value
 * rather than being empty or left as a template placeholder.
 */
export function isValidTurnstileKey(key?: string | null): key is string {
  const trimmed = (key ?? "").trim();
  if (trimmed.length < 10) return false;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("your-")) return false;
  if (PLACEHOLDER_MARKERS.some((marker) => lower.includes(marker))) {
    return false;
  }
  return true;
}
