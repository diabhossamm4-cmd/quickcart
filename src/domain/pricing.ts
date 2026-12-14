import { APP_CONFIG } from "../config/appConfig";
import { CartItem, OrderSummaryType, Product } from "../types";

/**
 * Converts a dollar amount to integer cents to avoid IEEE-754 floating-point drift.
 */
export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

/**
 * Converts integer cents back to a 2-decimal dollar amount.
 */
export function fromCents(cents: number): number {
  if (!Number.isFinite(cents)) return 0;
  return Math.round(cents) / 100;
}

/**
 * Rounds a monetary amount to 2 decimal places using integer-cent arithmetic.
 */
export function round2(amount: number): number {
  return fromCents(toCents(amount));
}

/**
 * Computes the effective per-order quantity cap for a product.
 * Effective cap = min(stock ?? 99, maxQuantity ?? 99, 99).
 */
export function getEffectiveMaxQuantity(
  product: Pick<Product, "stock" | "maxQuantity" | "inStock">
): number {
  if (!product.inStock) return 0;
  const stockCap =
    typeof product.stock === "number" && Number.isFinite(product.stock)
      ? Math.max(0, Math.floor(product.stock))
      : APP_CONFIG.defaultMaxQuantity;
  const maxQtyCap =
    typeof product.maxQuantity === "number" && Number.isFinite(product.maxQuantity)
      ? Math.max(0, Math.floor(product.maxQuantity))
      : APP_CONFIG.defaultMaxQuantity;
  return Math.min(stockCap, maxQtyCap, APP_CONFIG.defaultMaxQuantity);
}

/**
 * Computes the cart subtotal in dollars using integer-cent accumulation.
 */
export function calculateCartSubtotal(items: CartItem[]): number {
  const subtotalCents = items.reduce((sumCents, item) => {
    const qty = Math.max(0, Math.floor(item.quantity));
    return sumCents + toCents(item.product.price) * qty;
  }, 0);
  return fromCents(subtotalCents);
}

/**
 * Calculates the authoritative order financial summary using integer-cent arithmetic.
 * Guarantees:
 * - subtotal === 0 => discount = 0, deliveryFee = 0, tax = 0, total = 0
 * - discount is capped at subtotal (taxableAmount >= 0)
 * - tax is calculated on max(0, subtotal - discount)
 */
export function calculateOrderSummary(
  subtotal: number,
  discountRate: number = 0,
  freeDeliveryThreshold: number = APP_CONFIG.freeDeliveryThreshold,
  flatDeliveryFee: number = APP_CONFIG.flatDeliveryFee,
  taxRate: number = APP_CONFIG.taxRate
): OrderSummaryType {
  const subtotalCents = Math.max(0, toCents(subtotal));
  const safeTaxRate =
    Number.isFinite(taxRate) && taxRate >= 0 ? taxRate : APP_CONFIG.taxRate;

  if (subtotalCents === 0) {
    return {
      subtotal: 0,
      discount: 0,
      deliveryFee: 0,
      shipping: 0,
      tax: 0,
      total: 0,
      taxRate: safeTaxRate,
    };
  }

  const clampedRate =
    Number.isFinite(discountRate) && discountRate > 0
      ? Math.min(1, discountRate)
      : 0;
  const discountCents = Math.min(
    subtotalCents,
    Math.round(subtotalCents * clampedRate)
  );
  const taxableCents = Math.max(0, subtotalCents - discountCents);

  const thresholdCents = Math.max(0, toCents(freeDeliveryThreshold));
  const deliveryCents =
    subtotalCents >= thresholdCents ? 0 : Math.max(0, toCents(flatDeliveryFee));

  const taxCents = Math.round(taxableCents * safeTaxRate);
  const totalCents = taxableCents + taxCents + deliveryCents;

  const deliveryFee = fromCents(deliveryCents);

  return {
    subtotal: fromCents(subtotalCents),
    discount: fromCents(discountCents),
    deliveryFee,
    shipping: deliveryFee,
    tax: fromCents(taxCents),
    total: fromCents(totalCents),
    taxRate: safeTaxRate,
  };
}

/**
 * Formats a numeric dollar amount for display (e.g. "$199.99").
 */
export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? round2(amount) : 0;
  return `${APP_CONFIG.currencySymbol}${safeAmount.toFixed(2)}`;
}
