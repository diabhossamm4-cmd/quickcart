import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState } from "../src/components/common/EmptyState";
import { Header } from "../src/components/common/Header";
import { APP_CONFIG } from "../src/config/appConfig";
import { validateAddress, validatePayment } from "../src/domain/validators";
import { normalizeError } from "../src/services";
import { useCartStore } from "../src/store/cartStore";
import { useOrderStore } from "../src/store/orderStore";
import { DeliveryAddress, PaymentMethodSelection, PaymentMethodType } from "../src/types";
import { formatCurrency } from "../src/utils/formatters";

const SAVED_PRESETS: DeliveryAddress[] = [
  {
    id: "preset-home",
    title: "Home",
    fullName: "Sarah Jenkins",
    streetAddress: "742 Evergreen Terrace, Apt 4B",
    city: "San Francisco",
    phone: "+1 415 555 0192",
    notes: "Leave at front door",
    isDefault: true,
  },
  {
    id: "preset-office",
    title: "Office",
    fullName: "Sarah Jenkins",
    streetAddress: "500 Market Street, Suite 1200",
    city: "San Francisco",
    phone: "+1 415 555 0144",
    notes: "Call upon arrival at lobby",
    isDefault: false,
  },
];

const PAYMENT_OPTIONS: Array<{
  type: PaymentMethodType;
  label: string;
  subtitle: string;
  icon: keyof typeof Feather.glyphMap;
  last4?: string;
}> = [
  {
    type: "apple-pay",
    label: "Apple Pay / Wallet",
    subtitle: "Instant biometric checkout",
    icon: "smartphone",
  },
  {
    type: "card",
    label: "Card •••• 4242",
    subtitle: "Visa ending in 4242",
    icon: "credit-card",
    last4: "4242",
  },
  {
    type: "cash",
    label: "Cash on Delivery",
    subtitle: "Pay when your order arrives",
    icon: "dollar-sign",
  },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const activePromo = useCartStore((state) => state.activePromo);
  const getSummary = useCartStore((state) => state.getSummary);

  const placeOrder = useOrderStore((state) => state.placeOrder);
  const isSubmitting = useOrderStore((state) => state.isSubmitting);
  const submitError = useOrderStore((state) => state.submitError);
  const clearSubmitError = useOrderStore((state) => state.clearSubmitError);

  const summary = useMemo(() => {
    return getSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, activePromo]);

  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(
    SAVED_PRESETS[0].id
  );
  const [address, setAddress] = useState<DeliveryAddress>({ ...SAVED_PRESETS[0] });
  const [selectedPaymentType, setSelectedPaymentType] =
    useState<PaymentMethodType>("apple-pay");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const updateAddressField = (field: keyof DeliveryAddress, value: string) => {
    setSelectedPresetId(null);
    setAddress((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) clearSubmitError();
  };

  const applyPreset = (preset: DeliveryAddress) => {
    setSelectedPresetId(preset.id);
    setAddress({ ...preset });
    setFieldErrors({});
    if (submitError) clearSubmitError();
  };

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;

    const chosenOption = PAYMENT_OPTIONS.find((o) => o.type === selectedPaymentType);
    const paymentSelection: PaymentMethodSelection = chosenOption
      ? {
          type: chosenOption.type,
          label: chosenOption.label,
          ...(chosenOption.last4 ? { last4: chosenOption.last4 } : {}),
        }
      : { type: "cash", label: "Cash on Delivery" };

    const addrValidation = validateAddress(address);
    const payValidation = validatePayment(paymentSelection);

    if (!addrValidation.valid || !payValidation.valid) {
      setFieldErrors({
        ...addrValidation.fieldErrors,
        ...payValidation.fieldErrors,
      });
      return;
    }

    try {
      await placeOrder(address, paymentSelection);
      router.replace("/order-confirmation" as any);
    } catch (err) {
      const apiErr = normalizeError(err);
      if (apiErr.fieldErrors) {
        setFieldErrors(apiErr.fieldErrors);
      }
    }
  };

  if (items.length === 0) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
        <Header title="Checkout" showBack={true} showCart={false} />
        <EmptyState
          icon="shopping-bag"
          title="Your Cart is Empty"
          description="Add items to your cart before proceeding to checkout."
          actionLabel="Browse Catalog"
          onAction={() => router.replace("/(tabs)/" as any)}
        />
      </SafeAreaView>
    );
  }

  const taxPercent = Math.round(APP_CONFIG.taxRate * 100);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
      <Header title="Checkout" showBack={true} showCart={false} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-4 pt-3" showsVerticalScrollIndicator={false}>
          {/* Quick-Fill Saved Address Presets */}
          <View className="mb-4">
            <Text className="text-xs font-bold text-gray-400 dark:text-slate-400 uppercase tracking-wider mb-2 ms-1">
              Quick Fill Address
            </Text>
            <View className="flex-row">
              {SAVED_PRESETS.map((preset) => {
                const isActive = selectedPresetId === preset.id;
                return (
                  <TouchableOpacity
                    key={preset.id}
                    onPress={() => applyPreset(preset)}
                    accessibilityRole="button"
                    accessibilityLabel={`Fill ${preset.title} address`}
                    className={`flex-row items-center px-4 py-2.5 min-h-[44px] rounded-2xl me-2.5 border ${
                      isActive
                        ? "bg-blue-600 border-blue-600"
                        : "bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800"
                    }`}
                  >
                    <Feather
                      name={preset.title === "Home" ? "home" : "briefcase"}
                      size={14}
                      color={isActive ? "#FFFFFF" : "#6B7280"}
                    />
                    <Text
                      className={`ms-2 text-xs font-bold ${
                        isActive ? "text-white" : "text-gray-700 dark:text-slate-200"
                      }`}
                    >
                      {preset.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Delivery Address Form */}
          <View className="mb-5">
            <Text className="text-xs font-bold text-gray-400 dark:text-slate-400 uppercase tracking-wider mb-2 ms-1">
              Delivery Address
            </Text>
            <View className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 p-4 shadow-sm">
              {/* Full Name */}
              <View className="mb-3">
                <Text className="text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Full Name *
                </Text>
                <TextInput
                  value={address.fullName}
                  onChangeText={(v) => updateAddressField("fullName", v)}
                  placeholder="Enter your full name"
                  placeholderTextColor="#9CA3AF"
                  accessibilityLabel="Full Name"
                  className={`min-h-[44px] bg-gray-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white border ${
                    fieldErrors.fullName
                      ? "border-red-500"
                      : "border-gray-200 dark:border-slate-700"
                  }`}
                />
                {fieldErrors.fullName && (
                  <Text className="text-xs text-red-500 font-semibold mt-1">
                    {fieldErrors.fullName}
                  </Text>
                )}
              </View>

              {/* Street Address */}
              <View className="mb-3">
                <Text className="text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Street Address *
                </Text>
                <TextInput
                  value={address.streetAddress}
                  onChangeText={(v) => updateAddressField("streetAddress", v)}
                  placeholder="House number, street, apartment"
                  placeholderTextColor="#9CA3AF"
                  accessibilityLabel="Street Address"
                  className={`min-h-[44px] bg-gray-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white border ${
                    fieldErrors.streetAddress
                      ? "border-red-500"
                      : "border-gray-200 dark:border-slate-700"
                  }`}
                />
                {fieldErrors.streetAddress && (
                  <Text className="text-xs text-red-500 font-semibold mt-1">
                    {fieldErrors.streetAddress}
                  </Text>
                )}
              </View>

              {/* City */}
              <View className="mb-3">
                <Text className="text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  City *
                </Text>
                <TextInput
                  value={address.city}
                  onChangeText={(v) => updateAddressField("city", v)}
                  placeholder="Enter city"
                  placeholderTextColor="#9CA3AF"
                  accessibilityLabel="City"
                  className={`min-h-[44px] bg-gray-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white border ${
                    fieldErrors.city
                      ? "border-red-500"
                      : "border-gray-200 dark:border-slate-700"
                  }`}
                />
                {fieldErrors.city && (
                  <Text className="text-xs text-red-500 font-semibold mt-1">
                    {fieldErrors.city}
                  </Text>
                )}
              </View>

              {/* Phone */}
              <View className="mb-3">
                <Text className="text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Phone Number *
                </Text>
                <TextInput
                  value={address.phone}
                  onChangeText={(v) => updateAddressField("phone", v)}
                  placeholder="+1 415 555 0192"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  accessibilityLabel="Phone Number"
                  className={`min-h-[44px] bg-gray-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white border ${
                    fieldErrors.phone
                      ? "border-red-500"
                      : "border-gray-200 dark:border-slate-700"
                  }`}
                />
                {fieldErrors.phone && (
                  <Text className="text-xs text-red-500 font-semibold mt-1">
                    {fieldErrors.phone}
                  </Text>
                )}
              </View>

              {/* Delivery Notes (Optional) */}
              <View>
                <Text className="text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Delivery Instructions (Optional)
                </Text>
                <TextInput
                  value={address.notes ?? ""}
                  onChangeText={(v) => updateAddressField("notes", v)}
                  placeholder="Gate code, drop-off preference..."
                  placeholderTextColor="#9CA3AF"
                  accessibilityLabel="Delivery Instructions"
                  className="min-h-[44px] bg-gray-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white border border-gray-200 dark:border-slate-700"
                />
              </View>
            </View>
          </View>

          {/* Payment Methods Section */}
          <View className="mb-5">
            <Text className="text-xs font-bold text-gray-400 dark:text-slate-400 uppercase tracking-wider mb-2 ms-1">
              Payment Method
            </Text>
            <View className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 p-3 shadow-sm">
              {PAYMENT_OPTIONS.map((opt) => {
                const isSelected = selectedPaymentType === opt.type;
                return (
                  <TouchableOpacity
                    key={opt.type}
                    onPress={() => setSelectedPaymentType(opt.type)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={opt.label}
                    className={`p-3.5 min-h-[56px] rounded-2xl mb-2 border flex-row items-center justify-between ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/40 dark:bg-blue-950/30"
                        : "border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900"
                    }`}
                  >
                    <View className="flex-row items-center flex-1">
                      <Feather
                        name={opt.icon}
                        size={18}
                        color={isSelected ? "#2563EB" : "#6B7280"}
                      />
                      <View className="ms-3">
                        <Text className="text-sm font-bold text-gray-800 dark:text-slate-200">
                          {opt.label}
                        </Text>
                        <Text className="text-[11px] text-gray-400 dark:text-slate-400">
                          {opt.subtitle}
                        </Text>
                      </View>
                    </View>
                    <View
                      className={`w-5 h-5 rounded-full border items-center justify-center ${
                        isSelected
                          ? "border-blue-600 bg-blue-600"
                          : "border-gray-300 dark:border-slate-600"
                      }`}
                    >
                      {isSelected && <View className="w-2 h-2 rounded-full bg-white" />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Final Payment Review */}
          <View className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 p-5 shadow-sm mb-4">
            <Text className="text-sm font-black text-gray-900 dark:text-white mb-3">
              Order Summary ({items.reduce((acc, i) => acc + i.quantity, 0)} items)
            </Text>
            <View className="flex-row justify-between mb-1.5">
              <Text className="text-xs text-gray-500 dark:text-slate-400">Subtotal</Text>
              <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
                {formatCurrency(summary.subtotal)}
              </Text>
            </View>
            {summary.discount > 0 && (
              <View className="flex-row justify-between mb-1.5">
                <Text className="text-xs text-green-600 dark:text-green-400 font-bold">
                  Discount {activePromo ? `(${activePromo.code})` : ""}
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
            <View className="flex-row justify-between mb-2.5">
              <Text className="text-xs text-gray-500 dark:text-slate-400">
                Estimated Tax ({taxPercent}%)
              </Text>
              <Text className="text-xs font-bold text-gray-800 dark:text-slate-200">
                {formatCurrency(summary.tax)}
              </Text>
            </View>
            <View className="flex-row justify-between pt-3 border-t border-gray-100 dark:border-slate-800 items-center">
              <Text className="text-sm font-black text-gray-900 dark:text-white">
                Grand Total
              </Text>
              <Text className="text-xl font-black text-blue-600 dark:text-blue-400">
                {formatCurrency(summary.total)}
              </Text>
            </View>
          </View>

          {/* Submission Error Banner */}
          {submitError && (
            <View className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-2xl p-3.5 mb-4 flex-row items-center">
              <Feather name="alert-circle" size={16} color="#EF4444" />
              <Text className="text-xs font-semibold text-red-600 dark:text-red-400 ms-2 flex-1">
                {submitError}
              </Text>
            </View>
          )}

          {/* Place Order CTA */}
          <TouchableOpacity
            activeOpacity={0.9}
            disabled={isSubmitting}
            onPress={() => void handlePlaceOrder()}
            accessibilityRole="button"
            accessibilityLabel={`Place order for ${formatCurrency(summary.total)}`}
            className={`w-full min-h-[54px] py-4 rounded-2xl flex-row items-center justify-center shadow-lg mb-12 ${
              isSubmitting
                ? "bg-blue-400 dark:bg-blue-800"
                : "bg-blue-600 active:bg-blue-700 shadow-blue-300 dark:shadow-none"
            }`}
          >
            {isSubmitting ? (
              <>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text className="text-white text-base font-black ms-2.5">
                  Placing Order...
                </Text>
              </>
            ) : (
              <Text className="text-white text-base font-black tracking-tight">
                Place Order ({formatCurrency(summary.total)})
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
