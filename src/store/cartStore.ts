import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  calculateCartSubtotal,
  calculateOrderSummary,
  getEffectiveMaxQuantity,
} from "../domain/pricing";
import { normalizeError, promoService } from "../services";
import { CartItem, OrderSummaryType, Product, PromoCode } from "../types";
import { zustandStorage } from "./storageAdapter";

interface PromoActionResult {
  success: boolean;
  message: string;
}

interface CartState {
  items: CartItem[];
  activePromo: PromoCode | null;
  addToCart: (
    product: Product,
    quantity?: number,
    selectedColor?: string,
    selectedSize?: string
  ) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => PromoActionResult;
  applyPromoCodeAsync: (code: string) => Promise<PromoActionResult>;
  removePromoCode: () => void;
  getTotalCount: () => number;
  getSummary: () => OrderSummaryType;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      activePromo: null,

      addToCart: (product, quantity = 1, selectedColor, selectedSize) => {
        const maxQty = getEffectiveMaxQuantity(product);
        if (maxQty <= 0 || quantity <= 0) return;

        const itemId = `${product.id}-${selectedColor || "default"}-${selectedSize || "default"}`;

        set((state) => {
          const existingIndex = state.items.findIndex((item) => item.id === itemId);

          if (existingIndex > -1) {
            const newItems = [...state.items];
            const nextQty = Math.min(
              maxQty,
              newItems[existingIndex].quantity + Math.floor(quantity)
            );
            newItems[existingIndex] = {
              ...newItems[existingIndex],
              product,
              quantity: nextQty,
            };
            return { items: newItems };
          }

          const clampedQty = Math.min(maxQty, Math.max(1, Math.floor(quantity)));
          return {
            items: [
              ...state.items,
              { id: itemId, product, quantity: clampedQty, selectedColor, selectedSize },
            ],
          };
        });
      },

      removeFromCart: (itemId) => {
        set((state) => {
          const nextItems = state.items.filter((item) => item.id !== itemId);
          return {
            items: nextItems,
            activePromo: nextItems.length === 0 ? null : state.activePromo,
          };
        });
      },

      updateQuantity: (itemId, quantity) => {
        const roundedQty = Math.floor(quantity);
        if (roundedQty <= 0) {
          get().removeFromCart(itemId);
          return;
        }
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== itemId) return item;
            const maxQty = getEffectiveMaxQuantity(item.product);
            const clampedQty = maxQty > 0 ? Math.min(maxQty, roundedQty) : roundedQty;
            return { ...item, quantity: clampedQty };
          }),
        }));
      },

      clearCart: () => set({ items: [], activePromo: null }),

      applyPromoCode: (code) => {
        const subtotal = calculateCartSubtotal(get().items);
        if (promoService.validatePromoSync) {
          const result = promoService.validatePromoSync(code, subtotal);
          if (result.success && result.promo) {
            set({ activePromo: result.promo });
          }
          return { success: result.success, message: result.message };
        }

        // Fallback if using an HTTP-only IPromoService without sync fast-path
        void get().applyPromoCodeAsync(code);
        return { success: true, message: "Validating promo code..." };
      },

      applyPromoCodeAsync: async (code) => {
        const subtotal = calculateCartSubtotal(get().items);
        try {
          const promo = await promoService.validatePromo(code, subtotal);
          set({ activePromo: promo });
          return {
            success: true,
            message: `Code applied! ${Math.round(promo.discountRate * 100)}% off`,
          };
        } catch (err) {
          const apiErr = normalizeError(err);
          return { success: false, message: apiErr.message };
        }
      },

      removePromoCode: () => set({ activePromo: null }),

      getTotalCount: () => {
        return get().items.reduce((acc, item) => acc + item.quantity, 0);
      },

      getSummary: () => {
        const { items, activePromo } = get();
        const subtotal = calculateCartSubtotal(items);
        const discountRate = activePromo ? activePromo.discountRate : 0;
        return calculateOrderSummary(subtotal, discountRate);
      },
    }),
    {
      name: "quickcart-cart-storage",
      storage: zustandStorage,
    }
  )
);
