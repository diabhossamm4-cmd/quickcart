import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorState } from "../../src/components/common/ErrorState";
import { Header } from "../../src/components/common/Header";
import { SafeImage } from "../../src/components/common/SafeImage";
import { StatusBadge } from "../../src/components/orders/StatusBadge";
import { normalizeError, orderService } from "../../src/services";
import { useOrderStore } from "../../src/store/orderStore";
import { Order } from "../../src/types";
import { formatCurrency, formatDate } from "../../src/utils/formatters";

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();

  const cachedOrder = useOrderStore((state) =>
    orderId ? state.getOrderById(orderId) : undefined
  );

  const [order, setOrder] = useState<Order | undefined>(cachedOrder);
  const [isLoading, setIsLoading] = useState(!cachedOrder);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    if (!orderId) {
      setError("Order ID is missing.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const fetched = await orderService.getOrderById(orderId);
      setOrder(fetched);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (cachedOrder) {
      setOrder(cachedOrder);
      setIsLoading(false);
      return;
    }
    void loadOrder();
  }, [cachedOrder, loadOrder]);

  if (isLoading) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
        <Header title="Order Details" showBack={true} showCart={false} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !order) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
        <Header title="Order Details" showBack={true} showCart={false} />
        <ErrorState
          title="Order Not Found"
          message={error || "We could not find this order."}
          retryLabel="Back to Orders"
          onRetry={() => router.replace("/orders" as any)}
        />
      </SafeAreaView>
    );
  }

  const taxPercent = Math.round(order.summary.taxRate * 100);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
      <Header title={order.orderId} showBack={true} showCart={false} />

      <ScrollView
        className="flex-1 px-4 pt-3"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Status & Timestamp Card */}
        <View className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-gray-100 dark:border-slate-800 shadow-sm mb-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-xs font-bold text-gray-400 dark:text-slate-400 uppercase tracking-wider">
              Order Status
            </Text>
            <StatusBadge status={order.status} />
          </View>
          <Text className="text-xs text-gray-500 dark:text-slate-400">
            Placed on {formatDate(order.createdAt)}
          </Text>
          <Text className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-1">
            Estimated Delivery: {order.estimatedDelivery}
          </Text>
        </View>

        {/* Line Items Snapshot */}
        <View className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-gray-100 dark:border-slate-800 shadow-sm mb-4">
          <Text className="text-sm font-black text-gray-900 dark:text-white mb-3">
            Items ({order.itemCount})
          </Text>

          {order.items.map((item, idx) => (
            <View
              key={item.lineItemId}
              className={`flex-row items-center py-3 ${
                idx !== order.items.length - 1
                  ? "border-b border-gray-100 dark:border-slate-800"
                  : ""
              }`}
            >
              <SafeImage
                uri={item.imageUrl}
                className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-slate-800"
              />
              <View className="flex-1 ms-3">
                <Text
                  numberOfLines={1}
                  className="text-sm font-bold text-gray-900 dark:text-white"
                >
                  {item.title}
                </Text>
                <Text className="text-xs text-gray-400 dark:text-slate-400 mt-0.5">
                  {formatCurrency(item.unitPrice)} × {item.quantity}
                  {item.selectedSize ? ` • ${item.selectedSize}` : ""}
                </Text>
              </View>
              <Text className="text-sm font-extrabold text-gray-900 dark:text-white ms-2">
                {formatCurrency(item.lineTotal)}
              </Text>
            </View>
          ))}
        </View>

        {/* Delivery & Payment */}
        <View className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-gray-100 dark:border-slate-800 shadow-sm mb-4">
          <Text className="text-sm font-black text-gray-900 dark:text-white mb-3">
            Delivery & Payment
          </Text>
          <View className="flex-row items-start mb-3">
            <Feather name="map-pin" size={15} color="#6B7280" />
            <View className="ms-2.5 flex-1">
              <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
                {order.shippingAddress.fullName}
              </Text>
              <Text className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                {order.shippingAddress.streetAddress}, {order.shippingAddress.city}
              </Text>
              <Text className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                {order.shippingAddress.phone}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center pt-2.5 border-t border-gray-100 dark:border-slate-800">
            <Feather name="credit-card" size={15} color="#6B7280" />
            <Text className="text-xs font-semibold text-gray-700 dark:text-slate-300 ms-2.5">
              {order.paymentMethod.label}
            </Text>
          </View>
        </View>

        {/* Cost Breakdown */}
        <View className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-gray-100 dark:border-slate-800 shadow-sm">
          <Text className="text-sm font-black text-gray-900 dark:text-white mb-3">
            Payment Breakdown
          </Text>
          <View className="flex-row justify-between mb-1.5">
            <Text className="text-xs text-gray-500 dark:text-slate-400">Subtotal</Text>
            <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
              {formatCurrency(order.summary.subtotal)}
            </Text>
          </View>
          {order.summary.discount > 0 && (
            <View className="flex-row justify-between mb-1.5">
              <Text className="text-xs text-green-600 dark:text-green-400 font-semibold">
                Discount {order.promoCode ? `(${order.promoCode})` : ""}
              </Text>
              <Text className="text-xs font-bold text-green-600 dark:text-green-400">
                -{formatCurrency(order.summary.discount)}
              </Text>
            </View>
          )}
          <View className="flex-row justify-between mb-1.5">
            <Text className="text-xs text-gray-500 dark:text-slate-400">Delivery Fee</Text>
            <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
              {order.summary.deliveryFee === 0
                ? "FREE"
                : formatCurrency(order.summary.deliveryFee)}
            </Text>
          </View>
          <View className="flex-row justify-between mb-2">
            <Text className="text-xs text-gray-500 dark:text-slate-400">
              Tax ({taxPercent}%)
            </Text>
            <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
              {formatCurrency(order.summary.tax)}
            </Text>
          </View>
          <View className="flex-row justify-between pt-3 border-t border-gray-100 dark:border-slate-800 items-center">
            <Text className="text-sm font-black text-gray-900 dark:text-white">
              Total Paid
            </Text>
            <Text className="text-lg font-black text-blue-600 dark:text-blue-400">
              {formatCurrency(order.summary.total)}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
