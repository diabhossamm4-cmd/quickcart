import {
  buildSafeSearchRegex,
  escapeRegExp,
  normalizePhone,
  validateAddress,
  validateCartItemsForCheckout,
  validatePayment,
  validatePromoInput,
} from "../validators";
import { CartItem, Product } from "../../types";

const baseProduct: Product = {
  id: "p1",
  title: "Wireless Headphones",
  description: "Desc",
  price: 99.99,
  category: "electronics",
  images: [],
  rating: 4.8,
  reviewsCount: 20,
  inStock: true,
  stock: 5,
  maxQuantity: 3,
};

describe("domain/validators", () => {
  test("escapeRegExp and buildSafeSearchRegex handle regex metacharacters safely", () => {
    expect(escapeRegExp("a+b(c)?[d]")).toBe("a\\+b\\(c\\)\\?\\[d\\]");
    const regex = buildSafeSearchRegex("  Pro (2026)+  ");
    expect(regex).not.toBeNull();
    expect(regex!.test("Headphones Pro (2026)+ Edition")).toBe(true);
    expect(buildSafeSearchRegex("   ")).toBeNull();
  });

  test("validateAddress validates required fields and normalizes phone", () => {
    expect(normalizePhone(" (555) 123-4567 ")).toBe("5551234567");

    const invalid = validateAddress({
      fullName: "A",
      streetAddress: "123",
      city: "",
      phone: "123",
    });
    expect(invalid.valid).toBe(false);
    expect(Object.keys(invalid.fieldErrors)).toEqual([
      "fullName",
      "streetAddress",
      "city",
      "phone",
    ]);

    const valid = validateAddress({
      fullName: "Sarah Jenkins",
      streetAddress: "742 Evergreen Terrace",
      city: "San Francisco",
      phone: "+1 (415) 555-0192",
    });
    expect(valid.valid).toBe(true);
  });

  test("validatePayment rejects raw card PANs and invalid last4", () => {
    const rawPan = validatePayment({
      type: "card",
      label: "4111 1111 1111 1111",
    });
    expect(rawPan.valid).toBe(false);
    expect(rawPan.fieldErrors.label).toMatch(/Raw card numbers/);

    const badLast4 = validatePayment({
      type: "card",
      label: "Visa ending in 42",
      last4: "42",
    });
    expect(badLast4.valid).toBe(false);

    const ok = validatePayment({
      type: "card",
      label: "Visa •••• 4242",
      last4: "4242",
    });
    expect(ok.valid).toBe(true);
  });

  test("validatePromoInput normalizes uppercase and blocks invalid chars", () => {
    expect(validatePromoInput(" quick15 ")).toEqual({
      valid: true,
      normalized: "QUICK15",
    });
    expect(validatePromoInput("   ").valid).toBe(false);
    expect(validatePromoInput("BAD$CODE").valid).toBe(false);
  });

  test("validateCartItemsForCheckout checks stock and effective maxQuantity", () => {
    expect(validateCartItemsForCheckout([]).valid).toBe(false);

    const overCap: CartItem[] = [{ id: "c1", product: baseProduct, quantity: 4 }];
    const res = validateCartItemsForCheckout(overCap, [baseProduct]);
    expect(res.valid).toBe(false);
    expect(res.errors[0]).toContain("Only 3 unit(s)");

    const ok: CartItem[] = [{ id: "c1", product: baseProduct, quantity: 2 }];
    expect(validateCartItemsForCheckout(ok, [baseProduct]).valid).toBe(true);
  });
});
