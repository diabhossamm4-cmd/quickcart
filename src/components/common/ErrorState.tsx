import { Feather } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { AnimatedPressable } from "./AnimatedPressable";

interface ErrorStateProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
}

/**
 * Reusable error view with a Retry action for failed service/API requests.
 */
export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Something went wrong",
  message,
  retryLabel = "Retry",
  onRetry,
}) => {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16">
      <View className="w-20 h-20 rounded-full bg-red-50 dark:bg-red-950/40 items-center justify-center mb-5 border border-red-100 dark:border-red-900/50">
        <Feather name="alert-circle" size={34} color="#EF4444" />
      </View>
      <Text className="text-xl font-black text-gray-900 dark:text-white text-center mb-2">
        {title}
      </Text>
      <Text className="text-sm text-gray-500 dark:text-slate-400 text-center leading-relaxed mb-6">
        {message}
      </Text>
      {onRetry && (
        <AnimatedPressable
          scaleTo={0.94}
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
          className="bg-blue-600 px-6 py-3.5 rounded-2xl flex-row items-center shadow-md active:bg-blue-700 min-h-[44px]"
        >
          <Feather name="refresh-cw" size={15} color="#FFFFFF" />
          <Text className="text-white font-bold text-sm tracking-tight ms-2">
            {retryLabel}
          </Text>
        </AnimatedPressable>
      )}
    </View>
  );
};
