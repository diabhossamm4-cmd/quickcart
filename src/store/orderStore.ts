import { create } from "zustand";
import { persist } from "zustand/middleware";
import { validateAddress, validatePayment } from "../domain/validators";
import { AppApiError, normalizeError, orderService } from "../services";
import { DeliveryAddress, Order, PaymentMethodSelection } from "../types";
import { useCartStore } from "./cartStore";
import { zustandStorage } from "./storageAdapter";

interface OrderState {
  orders: Order[];
  lastConfirmedOrder: Order | null;
  isSubmitting: boolean;
  submitError: string | null;
  placeOrder: (
    address: DeliveryAddress,
    paymentMethod: PaymentMethodSelection
  ) => Promise<Order>;
  fetchOrders: () => Promise<void>;
  getOrderById: (orderId: string) => Order | undefined;
  clearSubmitError: () => void;
  clearOrders: () => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      lastConfirmedOrder: null,
      isSubmitting: false,
      submitError: null,

      placeOrder: async (address, paymentMethod) => {
        if (get().isSubmitting) {
          throw new AppApiError(
            "VALIDATION_ERROR",
            "Order submission already in progress",
            409
          );
        }

        const addrCheck = validateAddress(address);
        const payCheck = validatePayment(paymentMethod);
        if (!addrCheck.valid || !payCheck.valid) {
          const fieldErrors = { ...addrCheck.fieldErrors, ...payCheck.fieldErrors };
          const firstMsg =
            Object.values(fieldErrors)[0] || "Invalid checkout details";
          set({ submitError: firstMsg });
          throw new AppApiError("VALIDATION_ERROR", firstMsg, 400, fieldErrors);
        }

        const cartState = useCartStore.getState();
        if (!cartState.items || cartState.items.length === 0) {
          const msg = "Your cart is empty";
          set({ submitError: msg });
          throw new AppApiError("EMPTY_CART", msg, 400);
        }

        set({ isSubmitting: true, submitError: null });

        try {
          const order = await orderService.createOrder({
            items: cartState.items.map((item) => ({
              productId: item.product.id,
              quantity: item.quantity,
              selectedColor: item.selectedColor,
              selectedSize: item.selectedSize,
            })),
            shippingAddress: address,
            paymentMethod,
            promoCode: cartState.activePromo?.code ?? null,
          });

          set((state) => ({
            orders: [order, ...state.orders],
            lastConfirmedOrder: order,
            submitError: null,
          }));

          cartState.clearCart();
          return order;
        } catch (err) {
          const apiErr = normalizeError(err);
          set({ submitError: apiErr.message });
          throw apiErr;
        } finally {
          set({ isSubmitting: false });
        }
      },

      fetchOrders: async () => {
        try {
          const remoteOrders = await orderService.getOrders();
          if (remoteOrders.length > 0) {
            set({ orders: remoteOrders });
          }
        } catch {
          // Keep locally persisted orders if remote fetch fails
        }
      },

      getOrderById: (orderId) => {
        return get().orders.find((o) => o.orderId === orderId);
      },

      clearSubmitError: () => set({ submitError: null }),

      clearOrders: () => set({ orders: [], lastConfirmedOrder: null }),
    }),
    {
      name: "quickcart-orders-storage",
      storage: zustandStorage,
      partialize: (state) => ({
        orders: state.orders,
        lastConfirmedOrder: state.lastConfirmedOrder,
      }),
    }
  )
);
