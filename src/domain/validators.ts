import {
  CartItem,
  DeliveryAddress,
  PaymentMethodSelection,
  PaymentMethodType,
  Product,
} from "../types";
import { getEffectiveMaxQuantity } from "./pricing";

export interface ValidationResult {
  valid: boolean;
  fieldErrors: Record<string, string>;
}

const VALID_PAYMENT_TYPES: ReadonlyArray<PaymentMethodType> = [
  "apple-pay",
  "card",
  "cash",
];

/**
 * Escapes all RegExp metacharacters so user search input can never throw or cause ReDoS.
 */
export function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Normalizes and sanitizes a search query string.
 */
export function sanitizeSearchQuery(query: string): string {
  return query.trim().replace(/\s+/g, " ");
}

/**
 * Builds a safe case-insensitive RegExp from a user search query.
 */
export function buildSafeSearchRegex(query: string): RegExp | null {
  const sanitized = sanitizeSearchQuery(query);
  if (!sanitized) return null;
  return new RegExp(escapeRegExp(sanitized), "i");
}

/**
 * Strips formatting characters (spaces, dashes, parentheses, dots) from a phone number.
 */
export function normalizePhone(phone: string): string {
  return phone.trim().replace(/[\s\-().]/g, "");
}

/**
 * Validates a delivery address according to QuickCart domain constraints.
 */
export function validateAddress(
  address: Partial<DeliveryAddress> | null | undefined
): ValidationResult {
  const fieldErrors: Record<string, string> = {};

  if (!address) {
    return {
      valid: false,
      fieldErrors: { address: "Delivery address is required" },
    };
  }

  const fullName = (address.fullName ?? "").trim();
  if (fullName.length < 2) {
    fieldErrors.fullName = "Full name must be at least 2 characters";
  }

  const street = (address.streetAddress ?? address.addressLine ?? "").trim();
  if (street.length < 5) {
    fieldErrors.streetAddress = "Street address must be at least 5 characters";
  }

  const city = (address.city ?? "").trim();
  if (city.length < 1) {
    fieldErrors.city = "City is required";
  }

  const normalizedPhone = normalizePhone(address.phone ?? "");
  if (!/^\+?[0-9]{8,15}$/.test(normalizedPhone)) {
    fieldErrors.phone = "Phone number must contain 8 to 15 digits";
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

/**
 * Validates a payment method selection and ensures no raw PAN/CVV is stored.
 */
export function validatePayment(
  payment: Partial<PaymentMethodSelection> | null | undefined
): ValidationResult {
  const fieldErrors: Record<string, string> = {};

  if (!payment) {
    return {
      valid: false,
      fieldErrors: { paymentMethod: "Payment method is required" },
    };
  }

  if (!payment.type || !VALID_PAYMENT_TYPES.includes(payment.type)) {
    fieldErrors.type = "Unsupported payment method";
  }

  const label = (payment.label ?? "").trim();
  if (!label) {
    fieldErrors.label = "Payment method label is required";
  } else if (/\b\d{13,19}\b/.test(label.replace(/[\s-]/g, ""))) {
    fieldErrors.label = "Raw card numbers must not be stored";
  }

  if (payment.last4 !== undefined && !/^\d{4}$/.test(payment.last4)) {
    fieldErrors.last4 = "Card last4 must be exactly 4 digits";
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

/**
 * Validates and normalizes a promo code input string.
 */
export function validatePromoInput(code: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, normalized: "", error: "Please enter a promo code" };
  }
  if (!/^[A-Z0-9_-]{2,24}$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: "Promo code contains invalid characters",
    };
  }
  return { valid: true, normalized };
}

/**
 * Validates cart items against stock and quantity caps prior to checkout.
 */
export function validateCartItemsForCheckout(
  items: CartItem[],
  catalogProducts?: Product[]
): { valid: boolean; errors: string[] } {
  if (!items || items.length === 0) {
    return { valid: false, errors: ["Your cart is empty"] };
  }

  const errors: string[] = [];
  const catalogMap = catalogProducts
    ? new Map(catalogProducts.map((p) => [p.id, p]))
    : null;

  for (const item of items) {
    const authoritativeProduct = catalogMap
      ? catalogMap.get(item.product.id)
      : item.product;

    if (!authoritativeProduct) {
      errors.push(`Product "${item.product.title}" is no longer available`);
      continue;
    }

    if (!authoritativeProduct.inStock) {
      errors.push(`"${authoritativeProduct.title}" is currently out of stock`);
      continue;
    }

    const maxQty = getEffectiveMaxQuantity(authoritativeProduct);
    if (item.quantity < 1) {
      errors.push(`Invalid quantity for "${authoritativeProduct.title}"`);
    } else if (item.quantity > maxQty) {
      errors.push(
        `Only ${maxQty} unit(s) of "${authoritativeProduct.title}" available`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}
