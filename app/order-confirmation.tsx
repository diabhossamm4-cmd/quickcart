import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState } from "../src/components/common/EmptyState";
import { StatusBadge } from "../src/components/orders/StatusBadge";
import { useOrderStore } from "../src/store/orderStore";
import { formatCurrency } from "../src/utils/formatters";

export default function OrderConfirmationScreen() {
  const router = useRouter();
  const order = useOrderStore((state) => state.lastConfirmedOrder);

  if (!order) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
        <EmptyState
          icon="package"
          title="No Recent Order"
          description="You can view all your past purchases in Order History."
          actionLabel="View Order History"
          onAction={() => router.replace("/orders" as any)}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
      <ScrollView
        className="flex-1 px-5 pt-8"
        contentContainerStyle={{ paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Success Hero */}
        <View className="items-center mb-6">
          <View className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-950 items-center justify-center mb-4 border border-green-200 dark:border-green-800">
            <Feather name="check-circle" size={42} color="#16A34A" />
          </View>
          <Text className="text-2xl font-black text-gray-900 dark:text-white text-center mb-1.5">
            Order Confirmed!
          </Text>
          <Text className="text-xs text-gray-500 dark:text-slate-400 text-center leading-relaxed max-w-xs">
            Thank you for shopping with QuickCart. Your order has been received and is now being prepared.
          </Text>
        </View>

        {/* Order Receipt Card */}
        <View className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-gray-100 dark:border-slate-800 shadow-sm mb-5">
          <View className="flex-row items-center justify-between pb-3.5 border-b border-gray-100 dark:border-slate-800">
            <View>
              <Text className="text-[11px] font-bold text-gray-400 dark:text-slate-400 uppercase tracking-wider">
                Order ID
              </Text>
              <Text className="text-base font-black text-gray-900 dark:text-white mt-0.5">
                {order.orderId}
              </Text>
            </View>
            <StatusBadge status={order.status} />
          </View>

          <View className="py-3.5 border-b border-gray-100 dark:border-slate-800">
            <View className="flex-row items-center mb-2">
              <Feather name="clock" size={14} color="#2563EB" />
              <Text className="text-xs font-bold text-gray-800 dark:text-slate-200 ms-2">
                Estimated Delivery: {order.estimatedDelivery}
              </Text>
            </View>
            <View className="flex-row items-start mb-2">
              <Feather name="map-pin" size={14} color="#6B7280" />
              <Text className="text-xs text-gray-500 dark:text-slate-400 ms-2 flex-1">
                {order.shippingAddress.fullName} — {order.shippingAddress.streetAddress},{" "}
                {order.shippingAddress.city} ({order.shippingAddress.phone})
              </Text>
            </View>
            <View className="flex-row items-center">
              <Feather name="credit-card" size={14} color="#6B7280" />
              <Text className="text-xs text-gray-500 dark:text-slate-400 ms-2">
                {order.paymentMethod.label}
              </Text>
            </View>
          </View>

          {/* Total Paid */}
          <View className="flex-row items-center justify-between pt-3.5">
            <Text className="text-sm font-bold text-gray-600 dark:text-slate-300">
              Total Paid ({order.itemCount} {order.itemCount === 1 ? "item" : "items"})
            </Text>
            <Text className="text-xl font-black text-blue-600 dark:text-blue-400">
              {formatCurrency(order.summary.total)}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.replace("/orders" as any)}
          accessibilityRole="button"
          accessibilityLabel="View Order History"
          className="w-full min-h-[50px] bg-blue-600 py-3.5 rounded-2xl items-center justify-center mb-3 shadow-md"
        >
          <Text className="text-white text-sm font-black">View Order History</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.replace("/(tabs)/" as any)}
          accessibilityRole="button"
          accessibilityLabel="Continue Shopping"
          className="w-full min-h-[50px] bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 py-3.5 rounded-2xl items-center justify-center"
        >
          <Text className="text-gray-800 dark:text-slate-200 text-sm font-bold">
            Continue Shopping
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
