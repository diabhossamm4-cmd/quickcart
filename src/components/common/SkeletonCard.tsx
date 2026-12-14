import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

/**
 * Animated skeleton placeholder matching ProductCard dimensions to prevent layout shift.
 */
export const SkeletonCard: React.FC = () => {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 750 }),
        withTiming(0.45, { duration: 750 })
      ),
      -1,
      false
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={animatedStyle}
      className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-slate-800/80 mb-4 m-2"
    >
      <View className="w-full h-48 bg-gray-200 dark:bg-slate-800" />
      <View className="p-3.5">
        <View className="w-16 h-2.5 bg-gray-200 dark:bg-slate-800 rounded-full mb-2" />
        <View className="w-full h-3.5 bg-gray-200 dark:bg-slate-800 rounded-full mb-1.5" />
        <View className="w-2/3 h-3.5 bg-gray-200 dark:bg-slate-800 rounded-full mb-3" />
        <View className="w-20 h-3 bg-gray-200 dark:bg-slate-800 rounded-full mb-4" />
        <View className="flex-row items-center justify-between pt-2.5 border-t border-gray-100 dark:border-slate-800">
          <View className="w-14 h-5 bg-gray-200 dark:bg-slate-800 rounded-lg" />
          <View className="w-9 h-9 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        </View>
      </View>
    </Animated.View>
  );
};
