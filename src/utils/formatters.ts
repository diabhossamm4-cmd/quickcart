export {
  calculateCartSubtotal,
  calculateOrderSummary,
  formatCurrency,
  fromCents,
  getEffectiveMaxQuantity,
  round2,
  toCents,
} from "../domain/pricing";

/**
 * Formats an ISO-8601 timestamp into a readable local date/time string.
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
