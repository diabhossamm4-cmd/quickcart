import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AnimatedPressable } from "../../src/components/common/AnimatedPressable";
import { EmptyState } from "../../src/components/common/EmptyState";
import { Header } from "../../src/components/common/Header";
import { StatusBadge } from "../../src/components/orders/StatusBadge";
import { useOrderStore } from "../../src/store/orderStore";
import { Order } from "../../src/types";
import { formatCurrency, formatDate } from "../../src/utils/formatters";

export default function OrderHistoryScreen() {
  const router = useRouter();
  const orders = useOrderStore((state) => state.orders);
  const fetchOrders = useOrderStore((state) => state.fetchOrders);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const renderOrderCard = ({ item }: { item: Order }) => (
    <AnimatedPressable
      scaleTo={0.98}
      onPress={() => router.push(`/orders/${item.orderId}` as any)}
      accessibilityRole="button"
      accessibilityLabel={`Order ${item.orderId}, ${formatCurrency(item.summary.total)}`}
      className="bg-white dark:bg-slate-900 rounded-3xl p-4 mb-3 border border-gray-100 dark:border-slate-800 shadow-sm"
    >
      <View className="flex-row items-center justify-between mb-2.5">
        <View className="flex-1 me-2">
          <Text className="text-sm font-black text-gray-900 dark:text-white">
            {item.orderId}
          </Text>
          <Text className="text-xs text-gray-400 dark:text-slate-400 mt-0.5">
            {formatDate(item.createdAt)}
          </Text>
        </View>
        <StatusBadge status={item.status} />
      </View>

      <View className="flex-row items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-800">
        <Text className="text-xs font-semibold text-gray-500 dark:text-slate-400">
          {item.itemCount} {item.itemCount === 1 ? "item" : "items"} • {item.paymentMethod.label}
        </Text>
        <View className="flex-row items-center">
          <Text className="text-base font-black text-blue-600 dark:text-blue-400 me-1.5">
            {formatCurrency(item.summary.total)}
          </Text>
          <Feather name="chevron-right" size={16} color="#9CA3AF" />
        </View>
      </View>
    </AnimatedPressable>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
      <Header title="Order History" showBack={true} showCart={false} />

      <FlatList
        data={orders}
        keyExtractor={(item) => item.orderId}
        contentContainerStyle={{ padding: 16, paddingBottom: 40, flexGrow: 1 }}
        renderItem={renderOrderCard}
        ListEmptyComponent={
          <EmptyState
            icon="package"
            title="No Orders Yet"
            description="Once you place an order, you can track its status and view receipts here."
            actionLabel="Browse Catalog"
            onAction={() => router.replace("/(tabs)/" as any)}
          />
        }
      />
    </SafeAreaView>
  );
}
