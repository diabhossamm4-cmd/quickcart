import { PRODUCTS, PROMO_CODES } from "../data/mockData";
import {
  calculateOrderSummary,
  fromCents,
  getEffectiveMaxQuantity,
  round2,
  toCents,
} from "../domain/pricing";
import {
  normalizePhone,
  validateAddress,
  validatePayment,
} from "../domain/validators";
import {
  CreateOrderRequest,
  DeliveryAddress,
  Order,
  OrderItemSnapshot,
} from "../types";
import { AppApiError } from "./apiClient";
import { IOrderService } from "./types";

function generateOrderId(date: Date): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `QC-${yyyy}${mm}${dd}-${suffix}`;
}

export class MockOrderService implements IOrderService {
  private orders: Order[] = [];

  async createOrder(payload: CreateOrderRequest): Promise<Order> {
    if (!payload.items || payload.items.length === 0) {
      throw new AppApiError("EMPTY_CART", "Cannot place an order with an empty cart", 400);
    }

    const addrResult = validateAddress(payload.shippingAddress);
    const payResult = validatePayment(payload.paymentMethod);

    if (!addrResult.valid || !payResult.valid) {
      throw new AppApiError(
        "VALIDATION_ERROR",
        "Please fix the highlighted checkout fields",
        400,
        { ...addrResult.fieldErrors, ...payResult.fieldErrors }
      );
    }

    const catalogMap = new Map(PRODUCTS.map((p) => [p.id, p]));
    const snapshots: OrderItemSnapshot[] = [];
    let subtotalCents = 0;
    let totalUnits = 0;

    for (const reqItem of payload.items) {
      const product = catalogMap.get(reqItem.productId);
      if (!product) {
        throw new AppApiError(
          "NOT_FOUND",
          `Product "${reqItem.productId}" was not found`,
          404
        );
      }
      if (!product.inStock) {
        throw new AppApiError(
          "OUT_OF_STOCK",
          `"${product.title}" is currently out of stock`,
          409
        );
      }

      const maxQty = getEffectiveMaxQuantity(product);
      const quantity = Math.floor(reqItem.quantity);
      if (quantity < 1) {
        throw new AppApiError(
          "VALIDATION_ERROR",
          `Quantity for "${product.title}" must be at least 1`,
          400
        );
      }
      if (quantity > maxQty) {
        throw new AppApiError(
          "OUT_OF_STOCK",
          `Only ${maxQty} unit(s) of "${product.title}" available`,
          409
        );
      }

      const unitPrice = round2(product.price);
      const lineTotalCents = toCents(unitPrice) * quantity;
      subtotalCents += lineTotalCents;
      totalUnits += quantity;

      snapshots.push({
        lineItemId: `${product.id}-${reqItem.selectedColor || "default"}-${reqItem.selectedSize || "default"}`,
        productId: product.id,
        title: product.title,
        unitPrice,
        quantity,
        lineTotal: fromCents(lineTotalCents),
        imageUrl: product.images[0],
        selectedColor: reqItem.selectedColor,
        selectedSize: reqItem.selectedSize,
      });
    }

    const subtotal = fromCents(subtotalCents);
    let discountRate = 0;
    let appliedPromoCode: string | null = null;

    if (payload.promoCode) {
      const normalizedCode = payload.promoCode.trim().toUpperCase();
      const promo = PROMO_CODES.find(
        (p) => p.code.trim().toUpperCase() === normalizedCode
      );
      if (!promo) {
        throw new AppApiError("INVALID_PROMO", "Invalid promo code", 400);
      }
      if (promo.minSpend !== undefined && subtotalCents < toCents(promo.minSpend)) {
        throw new AppApiError(
          "INVALID_PROMO",
          `Minimum spend of $${promo.minSpend} required for ${promo.code}`,
          400
        );
      }
      discountRate = promo.discountRate;
      appliedPromoCode = promo.code;
    }

    const summary = calculateOrderSummary(subtotal, discountRate);
    const now = new Date();
    const street = (
      payload.shippingAddress.streetAddress ??
      payload.shippingAddress.addressLine ??
      ""
    ).trim();

    const sanitizedAddress: DeliveryAddress = {
      id: payload.shippingAddress.id,
      fullName: payload.shippingAddress.fullName.trim(),
      title: payload.shippingAddress.title?.trim(),
      streetAddress: street,
      addressLine: street,
      city: payload.shippingAddress.city.trim(),
      phone: normalizePhone(payload.shippingAddress.phone),
      notes: payload.shippingAddress.notes?.trim(),
      isDefault: payload.shippingAddress.isDefault,
    };

    const order: Order = {
      orderId: generateOrderId(now),
      createdAt: now.toISOString(),
      estimatedDelivery: "25-35 mins",
      status: "confirmed",
      items: snapshots,
      itemCount: totalUnits,
      shippingAddress: sanitizedAddress,
      paymentMethod: {
        type: payload.paymentMethod.type,
        label: payload.paymentMethod.label.trim(),
        ...(payload.paymentMethod.last4
          ? { last4: payload.paymentMethod.last4 }
          : {}),
      },
      promoCode: appliedPromoCode,
      summary,
    };

    this.orders = [order, ...this.orders];
    return order;
  }

  async getOrders(): Promise<Order[]> {
    return [...this.orders];
  }

  async getOrderById(orderId: string): Promise<Order> {
    const found = this.orders.find((o) => o.orderId === orderId.trim());
    if (!found) {
      throw new AppApiError(
        "NOT_FOUND",
        `Order "${orderId}" was not found`,
        404
      );
    }
    return found;
  }
}
