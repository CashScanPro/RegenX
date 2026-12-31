/** Partners whose link or QR code (/pricing?ref=<key>) brings subscribers. The name is what Stripe shows. */
const PARTNERS: Record<string, string> = {
  narevs: "Narev's Club",
};

/** Returns the partner's key, or undefined when the value is not a known partner. */
export function partnerKey(ref: unknown): string | undefined {
  if (typeof ref !== 'string') return undefined;
  const key = ref.trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(PARTNERS, key) ? key : undefined;
}

export function partnerName(key: string): string {
  return PARTNERS[key];
}
