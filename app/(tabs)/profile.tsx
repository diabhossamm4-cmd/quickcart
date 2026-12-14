import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Header } from "../../src/components/common/Header";
import { SafeImage } from "../../src/components/common/SafeImage";
import { useOrderStore } from "../../src/store/orderStore";

interface InfoDialogState {
  title: string;
  body: string;
}

interface MenuItem {
  icon: string;
  label: string;
  badge?: string;
  onPress: () => void;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

export default function ProfileScreen() {
  const router = useRouter();
  const ordersCount = useOrderStore((state) => state.orders.length);

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [dialog, setDialog] = useState<InfoDialogState | null>(null);

  const menuSections: MenuSection[] = [
    {
      title: "Orders & Activity",
      items: [
        {
          icon: "package",
          label: "My Orders",
          badge: ordersCount > 0 ? `${ordersCount} orders` : undefined,
          onPress: () => router.push("/orders" as any),
        },
        {
          icon: "map-pin",
          label: "Shipping Addresses",
          badge: "2 saved",
          onPress: () =>
            setDialog({
              title: "Shipping Addresses",
              body: "• Home: 742 Evergreen Terrace, Apt 4B, San Francisco, CA 94107\n• Office: 350 Mission St, Floor 12, San Francisco, CA 94105\n\nYou can also enter or edit your delivery address during Checkout.",
            }),
        },
        {
          icon: "credit-card",
          label: "Payment Methods",
          badge: "3 options",
          onPress: () =>
            setDialog({
              title: "Payment Methods",
              body: "• Cash on Delivery (Available)\n• Card ending in •••• 4242 (Default)\n• Apple Pay / Digital Wallet\n\nNo raw card numbers are stored on this device.",
            }),
        },
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          icon: "bell",
          label: "Push Notifications",
          badge: notificationsEnabled ? "On" : "Off",
          onPress: () => setNotificationsEnabled((prev) => !prev),
        },
        {
          icon: "globe",
          label: "Language",
          badge: "English (US)",
          onPress: () =>
            setDialog({
              title: "Language",
              body: "QuickCart is currently set to English (US) with RTL-ready layout support.",
            }),
        },
        {
          icon: "shield",
          label: "Security & Biometrics",
          badge: biometricsEnabled ? "Enabled" : "Off",
          onPress: () => setBiometricsEnabled((prev) => !prev),
        },
      ],
    },
    {
      title: "Support",
      items: [
        {
          icon: "help-circle",
          label: "Help & FAQ",
          onPress: () =>
            setDialog({
              title: "Help & FAQ",
              body: "• Free delivery on orders over $100.\n• Promo codes: Try QUICK15 (15% off), WELCOME10 (10% off), or SAVE20 ($20 off orders $100+).\n• Orders can be tracked anytime from My Orders.",
            }),
        },
        {
          icon: "file-text",
          label: "Terms of Service",
          onPress: () =>
            setDialog({
              title: "Terms of Service",
              body: "QuickCart Demo Storefront. All orders and payments in this build run in local/mock simulation mode unless connected to a live backend.",
            }),
        },
        {
          icon: "mail",
          label: "Contact Customer Care",
          onPress: () =>
            setDialog({
              title: "Customer Care",
              body: "Email: support@quickcart.example.com\nHours: Daily, 9:00 AM – 9:00 PM PST",
            }),
        },
      ],
    },
  ];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
      <Header title="My Account" showCart={false} />

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-4 pt-4">
        {/* User Card */}
        <View className="flex-row items-center bg-white dark:bg-slate-900 p-4 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm mb-6">
          <SafeImage
            uri="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80"
            className="w-16 h-16 rounded-full bg-gray-200 dark:bg-slate-700"
          />
          <View className="ms-4 flex-1">
            <Text className="text-lg font-black text-gray-900 dark:text-white">Sarah Jenkins</Text>
            <Text className="text-xs text-gray-400 dark:text-slate-400">sarah.jenkins@example.com</Text>
            <View className="flex-row items-center mt-1.5 self-start bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-100 dark:border-blue-900">
              <Feather name="award" size={12} color="#2563EB" />
              <Text className="text-[10px] font-bold text-blue-700 dark:text-blue-300 ms-1">
                Gold Member (500 pts)
              </Text>
            </View>
          </View>
        </View>

        {/* Menu Sections */}
        {menuSections.map((section, idx) => (
          <View key={idx} className="mb-5">
            <Text className="text-xs font-bold text-gray-400 dark:text-slate-400 uppercase tracking-wider mb-2 ms-1">
              {section.title}
            </Text>
            <View className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 overflow-hidden shadow-sm">
              {section.items.map((item, itemIdx) => (
                <TouchableOpacity
                  key={itemIdx}
                  activeOpacity={0.7}
                  onPress={item.onPress}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  className={`flex-row items-center justify-between p-3.5 min-h-[48px] ${
                    itemIdx !== section.items.length - 1
                      ? "border-b border-gray-50 dark:border-slate-800/60"
                      : ""
                  }`}
                >
                  <View className="flex-row items-center">
                    <View className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-slate-800 items-center justify-center me-3">
                      <Feather name={item.icon as any} size={16} color="#64748B" />
                    </View>
                    <Text className="text-sm font-semibold text-gray-800 dark:text-slate-200">
                      {item.label}
                    </Text>
                  </View>

                  <View className="flex-row items-center">
                    {item.badge && (
                      <Text className="text-xs text-gray-400 dark:text-slate-400 me-2 font-medium">
                        {item.badge}
                      </Text>
                    )}
                    <Feather name="chevron-right" size={16} color="#9CA3AF" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Sign Out Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            setDialog({
              title: "Guest Session",
              body: "You are browsing QuickCart in guest demo mode. Your cart, wishlist, and order history remain saved locally on this device.",
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Log Out"
          className="flex-row items-center justify-center bg-red-50 dark:bg-red-950/30 p-3.5 min-h-[48px] rounded-2xl border border-red-100 dark:border-red-900/40 mb-6"
        >
          <Feather name="log-out" size={16} color="#EF4444" />
          <Text className="text-red-500 font-bold text-sm ms-2">Log Out</Text>
        </TouchableOpacity>

        <View className="h-28" />
      </ScrollView>

      {/* Info Modal */}
      <Modal
        visible={dialog !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDialog(null)}
      >
        <Pressable
          onPress={() => setDialog(null)}
          className="flex-1 bg-black/50 items-center justify-center px-6"
        >
          <Pressable
            onPress={() => {}}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800"
          >
            <Text className="text-lg font-extrabold text-gray-900 dark:text-white mb-2">
              {dialog?.title}
            </Text>
            <Text className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed mb-5">
              {dialog?.body}
            </Text>
            <TouchableOpacity
              onPress={() => setDialog(null)}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              className="w-full min-h-[44px] bg-blue-600 rounded-2xl items-center justify-center py-3"
            >
              <Text className="text-white font-bold text-sm">Got it</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
