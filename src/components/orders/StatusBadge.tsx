import React from "react";
import { Text, View } from "react-native";
import { OrderStatus } from "../../types";

interface StatusBadgeProps {
  status: OrderStatus;
}

const STATUS_STYLES: Record<
  OrderStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  confirmed: {
    label: "Confirmed",
    bg: "bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800",
    text: "text-blue-700 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  preparing: {
    label: "Preparing",
    bg: "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800",
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    bg: "bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800",
    text: "text-purple-700 dark:text-purple-300",
    dot: "bg-purple-500",
  },
  delivered: {
    label: "Delivered",
    bg: "bg-green-50 dark:bg-green-950/60 border-green-200 dark:border-green-800",
    text: "text-green-700 dark:text-green-300",
    dot: "bg-green-500",
  },
  cancelled: {
    label: "Cancelled",
    bg: "bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800",
    text: "text-red-700 dark:text-red-300",
    dot: "bg-red-500",
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.confirmed;

  return (
    <View className={`flex-row items-center px-2.5 py-1 rounded-full border ${style.bg}`}>
      <View className={`w-1.5 h-1.5 rounded-full me-1.5 ${style.dot}`} />
      <Text className={`text-[11px] font-bold ${style.text}`}>{style.label}</Text>
    </View>
  );
};
