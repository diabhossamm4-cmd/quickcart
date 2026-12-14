import { Feather } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { fromCents, getEffectiveMaxQuantity, toCents } from "../../domain/pricing";
import { useCartStore } from "../../store/cartStore";
import { useThemeStore } from "../../store/themeStore";
import { CartItem } from "../../types";
import { formatCurrency } from "../../utils/formatters";
import { AnimatedPressable } from "../common/AnimatedPressable";
import { SafeImage } from "../common/SafeImage";

interface CartItemRowProps {
  item: CartItem;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({ item }) => {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === "dark";

  const maxQuantity = getEffectiveMaxQuantity(item.product);
  const isAtMax = maxQuantity > 0 && item.quantity >= maxQuantity;
  const lineTotal = fromCents(toCents(item.product.price) * item.quantity);

  return (
    <View className="flex-row items-center bg-white dark:bg-slate-900 p-3.5 rounded-3xl mb-3 border border-gray-100 dark:border-slate-800 shadow-sm">
      {/* Product thumbnail */}
      <SafeImage
        uri={item.product.images[0]}
        className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-slate-800"
        resizeMode="cover"
      />

      {/* Details */}
      <View className="flex-1 ms-3.5">
        <View className="flex-row items-start justify-between">
          <Text
            numberOfLines={1}
            className="text-sm font-bold text-gray-900 dark:text-white flex-1 me-2"
          >
            {item.product.title}
          </Text>
          <TouchableOpacity
            onPress={() => removeFromCart(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.product.title} from cart`}
            className="min-w-[44px] min-h-[44px] items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40 -mt-2 -me-2"
          >
            <Feather name="trash-2" size={15} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {/* Selected options */}
        <View className="flex-row items-center mt-0.5">
          {item.selectedSize && (
            <Text className="text-xs text-gray-400 dark:text-slate-400 me-2 font-medium">
              Size: {item.selectedSize}
            </Text>
          )}
          {item.selectedColor && (
            <View className="flex-row items-center">
              <Text className="text-xs text-gray-400 dark:text-slate-400 me-1 font-medium">
                Color:
              </Text>
              <View
                className="w-3.5 h-3.5 rounded-full border border-gray-300 dark:border-slate-600 shadow-sm"
                style={{ backgroundColor: item.selectedColor }}
              />
            </View>
          )}
        </View>

        {/* Price & Quantity Controls */}
        <View className="flex-row items-center justify-between mt-2.5">
          <View>
            <Text className="text-base font-extrabold text-blue-600 dark:text-blue-400">
              {formatCurrency(lineTotal)}
            </Text>
            {isAtMax && (
              <Text className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                Max limit ({maxQuantity})
              </Text>
            )}
          </View>

          <View className="flex-row items-center bg-gray-100 dark:bg-slate-800 rounded-2xl px-1.5 py-1 border border-transparent dark:border-slate-700">
            <AnimatedPressable
              scaleTo={0.88}
              onPress={() => updateQuantity(item.id, item.quantity - 1)}
              accessibilityRole="button"
              accessibilityLabel={`Decrease quantity of ${item.product.title}`}
              className="w-11 h-11 items-center justify-center rounded-xl bg-white dark:bg-slate-700 shadow-sm"
            >
              <Feather
                name={item.quantity <= 1 ? "trash-2" : "minus"}
                size={13}
                color={item.quantity <= 1 ? "#EF4444" : isDark ? "#FFFFFF" : "#1F2937"}
              />
            </AnimatedPressable>

            <Text className="text-xs font-bold text-gray-900 dark:text-white mx-3">
              {item.quantity}
            </Text>

            <AnimatedPressable
              scaleTo={0.88}
              disabled={isAtMax}
              onPress={() => updateQuantity(item.id, item.quantity + 1)}
              accessibilityRole="button"
              accessibilityLabel={`Increase quantity of ${item.product.title}`}
              className={`w-11 h-11 items-center justify-center rounded-xl shadow-sm ${
                isAtMax
                  ? "bg-gray-200 dark:bg-slate-800 opacity-50"
                  : "bg-white dark:bg-slate-700"
              }`}
            >
              <Feather name="plus" size={13} color={isDark ? "#FFFFFF" : "#1F2937"} />
            </AnimatedPressable>
          </View>
        </View>
      </View>
    </View>
  );
};
