// Domain Entities & API Contracts for QuickCart

// --- Catalog Entities ---

export interface Category {
  id: string;
  name: string;
  icon: string;
  sortOrder?: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number; // Current unit price in USD (2 decimal places)
  originalPrice?: number; // Pre-discount MSRP
  discountPercentage?: number;
  rating: number; // 0.0 - 5.0
  reviewsCount: number;
  category: string; // Foreign key -> Category.id
  images: string[];
  inStock: boolean;
  stock?: number; // Optional inventory count; default cap = 99
  maxQuantity?: number; // Per-order cap; effective cap = min(stock ?? 99, maxQuantity ?? 99)
  colors?: string[];
  sizes?: string[];
  isFeatured?: boolean;
}

// --- Cart Entities ---

export interface CartItem {
  id: string; // Composite key: `${product.id}-${color ?? 'default'}-${size ?? 'default'}`
  product: Product;
  quantity: number; // Integer >= 1 and <= effectiveMaxQuantity
  selectedColor?: string;
  selectedSize?: string;
}

export interface PromoCode {
  code: string; // Uppercase trimmed code, e.g. "QUICK15"
  discountRate: number; // 0.0 - 1.0 (e.g. 0.15 = 15%)
  minSpend?: number; // Optional minimum subtotal required
  expiresAt?: string; // ISO-8601 timestamp
}

export interface OrderSummaryType {
  subtotal: number; // Sum of (item.price * item.quantity)
  discount: number; // >= 0, capped at subtotal
  deliveryFee: number; // 0 if subtotal === 0 or subtotal >= freeDeliveryThreshold
  /** Alias for deliveryFee maintained for UI compatibility */
  shipping: number;
  tax: number; // Calculated on max(0, subtotal - discount)
  total: number; // subtotal - discount + tax + deliveryFee
  taxRate: number; // Applied tax rate (e.g. 0.08)
}

// --- Checkout & Order Entities ---

export type PaymentMethodType = "apple-pay" | "card" | "cash";

export interface PaymentMethodSelection {
  type: PaymentMethodType;
  label: string; // Masked/safe display label ONLY, e.g. "Card •••• 4242" or "Cash on Delivery"
  last4?: string; // Optional 4-digit suffix for card display; NEVER store PAN/CVV
}

export interface DeliveryAddress {
  id: string;
  fullName: string; // Min 2 chars (trimmed)
  title?: string; // e.g. "Home", "Office"
  streetAddress: string; // Min 5 chars (trimmed)
  /** Legacy alias for streetAddress maintained for UI compatibility */
  addressLine?: string;
  city: string; // Non-empty (trimmed)
  phone: string; // 8-15 digits (normalized)
  notes?: string; // Optional delivery instructions
  isDefault: boolean;
}

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItemSnapshot {
  lineItemId: string; // CartItem.id at checkout
  productId: string;
  title: string; // Snapshot of product.title
  unitPrice: number; // Snapshot of product.price at purchase time
  quantity: number;
  lineTotal: number; // round2(unitPrice * quantity)
  imageUrl?: string; // Primary thumbnail URL
  selectedColor?: string;
  selectedSize?: string;
}

export interface Order {
  orderId: string; // Unique ID, e.g. "QC-20261214-8F3A"
  createdAt: string; // ISO-8601 timestamp
  estimatedDelivery: string; // e.g. "25-35 mins" or ISO timestamp
  status: OrderStatus;
  items: OrderItemSnapshot[];
  itemCount: number; // Total units across all items
  shippingAddress: DeliveryAddress;
  paymentMethod: PaymentMethodSelection;
  promoCode?: string | null;
  summary: OrderSummaryType;
}

// --- Unified API Error & Request/Response Contracts ---

export type ApiErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "OUT_OF_STOCK"
  | "EMPTY_CART"
  | "INVALID_PROMO"
  | "SERVER_ERROR";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  status: number;
  fieldErrors?: Record<string, string>;
}

export interface CreateOrderRequestItem {
  productId: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface CreateOrderRequest {
  items: CreateOrderRequestItem[];
  shippingAddress: DeliveryAddress;
  paymentMethod: PaymentMethodSelection;
  promoCode?: string | null;
}

export interface CreateOrderResponse {
  order: Order; // Server/service computes authoritative prices, snapshots, orderId, timestamp
}

export interface ValidatePromoRequest {
  code: string;
  subtotal: number;
}

export interface ValidatePromoResponse {
  valid: true;
  promo: PromoCode;
  discountAmount: number;
}
