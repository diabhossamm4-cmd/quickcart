import {
  calculateCartSubtotal,
  calculateOrderSummary,
  formatCurrency,
  fromCents,
  getEffectiveMaxQuantity,
  round2,
  toCents,
} from "../pricing";
import { CartItem, Product } from "../../types";

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: "p1",
  title: "Test Product",
  description: "Test",
  price: 19.99,
  category: "electronics",
  images: [],
  rating: 4.5,
  reviewsCount: 10,
  inStock: true,
  ...overrides,
});

describe("domain/pricing", () => {
  test("toCents and fromCents prevent IEEE-754 float drift", () => {
    expect(toCents(0.1) + toCents(0.2)).toBe(30);
    expect(fromCents(toCents(0.1) + toCents(0.2))).toBe(0.3);
    expect(round2(19.995)).toBe(20);
    expect(toCents(Number.NaN)).toBe(0);
  });

  test("getEffectiveMaxQuantity enforces stock, maxQuantity, and default cap", () => {
    expect(getEffectiveMaxQuantity(makeProduct({ inStock: false, stock: 50 }))).toBe(0);
    expect(getEffectiveMaxQuantity(makeProduct({ inStock: true, stock: 5, maxQuantity: 10 }))).toBe(5);
    expect(getEffectiveMaxQuantity(makeProduct({ inStock: true, stock: 50, maxQuantity: 8 }))).toBe(8);
    expect(getEffectiveMaxQuantity(makeProduct({ inStock: true, stock: 200, maxQuantity: 150 }))).toBe(99);
  });

  test("calculateCartSubtotal sums line items accurately", () => {
    const items: CartItem[] = [
      { id: "c1", product: makeProduct({ price: 19.99 }), quantity: 2 },
      { id: "c2", product: makeProduct({ id: "p2", price: 10.01 }), quantity: 3 },
    ];
    expect(calculateCartSubtotal(items)).toBe(70.01);
  });

  test("calculateOrderSummary returns zeros for empty subtotal", () => {
    const summary = calculateOrderSummary(0, 0.15);
    expect(summary).toEqual({
      subtotal: 0,
      discount: 0,
      deliveryFee: 0,
      shipping: 0,
      tax: 0,
      total: 0,
      taxRate: 0.08,
    });
  });

  test("calculateOrderSummary charges delivery below $100 and waives it at >= $100", () => {
    const below = calculateOrderSummary(50, 0.1);
    expect(below.discount).toBe(5);
    expect(below.deliveryFee).toBe(9.99);
    expect(below.tax).toBe(3.6); // 8% of 45
    expect(below.total).toBe(58.59);

    const above = calculateOrderSummary(100, 0.15);
    expect(above.discount).toBe(15);
    expect(above.deliveryFee).toBe(0);
    expect(above.tax).toBe(6.8); // 8% of 85
    expect(above.total).toBe(91.8);
  });

  test("formatCurrency formats safely", () => {
    expect(formatCurrency(199.9)).toBe("$199.90");
    expect(formatCurrency(Number.POSITIVE_INFINITY)).toBe("$0.00");
  });
});
