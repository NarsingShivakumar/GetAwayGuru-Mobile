/** INR formatting without relying on Intl (Hermes builds may lack full ICU). */
export function formatINR(amount: number): string {
  const negative = amount < 0;
  const [intPart, frac] = Math.abs(Math.round(amount * 100) / 100).toFixed(2).split('.');
  const last3 = intPart.slice(-3);
  const rest = intPart.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}` : last3;
  return `${negative ? '−' : ''}₹${grouped}${frac === '00' ? '' : `.${frac}`}`;
}

/** Original price is only shown when it is a real, larger number. */
export const validStrikePrice = (current: number, original?: number | null): number | null =>
  typeof original === 'number' && Number.isFinite(original) && original > current ? original : null;

export const discountPercent = (current: number, original: number) =>
  Math.round(((original - current) / original) * 100);

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
