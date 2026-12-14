import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { APP_CONFIG } from "../../config/appConfig";
import { calculateOrderSummary } from "../../domain/pricing";
import { useCartStore } from "../../store/cartStore";
import { formatCurrency } from "../../utils/formatters";

export const OrderSummary: React.FC = () => {
  const [promoInput, setPromoInput] = useState("");
  const [feedback, setFeedback] = useState<{ message: string; isError: boolean } | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  const items = useCartStore((state) => state.items);
  const activePromo = useCartStore((state) => state.activePromo);
  const getSummary = useCartStore((state) => state.getSummary);
  const applyPromoCodeAsync = useCartStore((state) => state.applyPromoCodeAsync);
  const removePromoCode = useCartStore((state) => state.removePromoCode);

  const summary = useMemo(() => {
    if (items.length === 0) return calculateOrderSummary(0, 0);
    return getSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, activePromo]);

  const handleApply = async () => {
    if (!promoInput.trim() || isApplying) return;
    setIsApplying(true);
    try {
      const res = await applyPromoCodeAsync(promoInput);
      setFeedback({ message: res.message, isError: !res.success });
      if (res.success) {
        setPromoInput("");
      }
    } finally {
      setIsApplying(false);
    }
  };

  const taxPercent = Math.round(APP_CONFIG.taxRate * 100);

  return (
    <View className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-gray-100 dark:border-slate-800 shadow-sm mb-4">
      <Text className="text-base font-black text-gray-900 dark:text-white mb-3 tracking-tight">
        Order Summary
      </Text>

      {/* Promo Code Input */}
      {activePromo ? (
        <View className="flex-row items-center justify-between bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 px-3.5 py-2.5 rounded-2xl mb-3.5">
          <View className="flex-row items-center flex-1">
            <Feather name="tag" size={16} color="#059669" />
            <Text className="text-xs font-bold text-green-700 dark:text-green-400 ms-2">
              Code {activePromo.code} Applied ({Math.round(activePromo.discountRate * 100)}% off)
            </Text>
          </View>
          <TouchableOpacity
            onPress={removePromoCode}
            accessibilityRole="button"
            accessibilityLabel="Remove promo code"
            className="min-w-[44px] min-h-[44px] items-center justify-center -me-2"
          >
            <Feather name="x" size={16} color="#059669" />
          </TouchableOpacity>
        </View>
      ) : (
        <View className="mb-3.5">
          <View className="flex-row items-center">
            <TextInput
              value={promoInput}
              onChangeText={(text) => {
                setPromoInput(text);
                setFeedback(null);
              }}
              placeholder="Promo code (e.g. QUICK15)"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="characters"
              accessibilityLabel="Promo code input"
              className="flex-1 min-h-[44px] bg-gray-100 dark:bg-slate-800 rounded-2xl px-3.5 py-2.5 text-xs text-gray-900 dark:text-white me-2 border border-transparent dark:border-slate-700"
            />
            <TouchableOpacity
              onPress={() => void handleApply()}
              disabled={isApplying || !promoInput.trim()}
              accessibilityRole="button"
              accessibilityLabel="Apply promo code"
              className={`min-h-[44px] justify-center px-4 py-2.5 rounded-2xl ${
                isApplying || !promoInput.trim()
                  ? "bg-gray-300 dark:bg-slate-700"
                  : "bg-gray-900 dark:bg-blue-600"
              }`}
            >
              <Text className="text-white text-xs font-bold">
                {isApplying ? "..." : "Apply"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Helpful promo code pill suggestions */}
          <View className="flex-row items-center flex-wrap mt-2 ms-1">
            <Text className="text-[10px] text-gray-400 dark:text-slate-500 me-1.5">Try:</Text>
            {["WELCOME10", "QUICK15", "SAVE20"].map((code) => (
              <TouchableOpacity
                key={code}
                onPress={() => {
                  setPromoInput(code);
                  setFeedback(null);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Use promo code ${code}`}
                className="bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-md me-1.5 mb-1 border border-blue-100 dark:border-blue-900"
              >
                <Text className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                  {code}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {feedback && (
            <Text
              className={`text-[11px] mt-1 ms-1 font-semibold ${
                feedback.isError ? "text-red-500" : "text-green-600 dark:text-green-400"
              }`}
            >
              {feedback.message}
            </Text>
          )}
        </View>
      )}

      {/* Cost Breakdown */}
      <View className="space-y-2 border-t border-gray-100 dark:border-slate-800 pt-3">
        <View className="flex-row justify-between mb-1.5">
          <Text className="text-xs text-gray-500 dark:text-slate-400">Subtotal</Text>
          <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
            {formatCurrency(summary.subtotal)}
          </Text>
        </View>

        {summary.discount > 0 && (
          <View className="flex-row justify-between mb-1.5">
            <Text className="text-xs text-green-600 dark:text-green-400 font-semibold">
              Discount
            </Text>
            <Text className="text-xs font-bold text-green-600 dark:text-green-400">
              -{formatCurrency(summary.discount)}
            </Text>
          </View>
        )}

        <View className="flex-row justify-between mb-1.5">
          <Text className="text-xs text-gray-500 dark:text-slate-400">Delivery Fee</Text>
          <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
            {summary.deliveryFee === 0 ? "FREE" : formatCurrency(summary.deliveryFee)}
          </Text>
        </View>

        <View className="flex-row justify-between mb-2">
          <Text className="text-xs text-gray-500 dark:text-slate-400">
            Estimated Tax ({taxPercent}%)
          </Text>
          <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
            {formatCurrency(summary.tax)}
          </Text>
        </View>

        <View className="flex-row justify-between pt-2.5 border-t border-gray-100 dark:border-slate-800 items-center">
          <Text className="text-sm font-black text-gray-900 dark:text-white">Grand Total</Text>
          <Text className="text-lg font-black text-blue-600 dark:text-blue-400">
            {formatCurrency(summary.total)}
          </Text>
        </View>
      </View>
    </View>
  );
};
