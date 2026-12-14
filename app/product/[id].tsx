import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AnimatedHeart } from "../../src/components/common/AnimatedHeart";
import { AnimatedPressable } from "../../src/components/common/AnimatedPressable";
import { ErrorState } from "../../src/components/common/ErrorState";
import { SafeImage } from "../../src/components/common/SafeImage";
import { StarRating } from "../../src/components/common/StarRating";
import { getEffectiveMaxQuantity } from "../../src/domain/pricing";
import { catalogService, normalizeError } from "../../src/services";
import { useCartStore } from "../../src/store/cartStore";
import { useCatalogStore } from "../../src/store/catalogStore";
import { useThemeStore } from "../../src/store/themeStore";
import { useWishlistStore } from "../../src/store/wishlistStore";
import { Product } from "../../src/types";
import { formatCurrency } from "../../src/utils/formatters";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();

  const cachedProduct = useCatalogStore((s) =>
    productId ? s.getProductById(productId) : undefined
  );

  const [product, setProduct] = useState<Product | undefined>(cachedProduct);
  const [isLoading, setIsLoading] = useState(!cachedProduct);
  const [error, setError] = useState<string | null>(null);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    cachedProduct?.colors?.[0]
  );
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    cachedProduct?.sizes?.[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === "dark";

  const addToCart = useCartStore((state) => state.addToCart);
  const totalCartItems = useCartStore((state) => state.getTotalCount());
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const isFavorite = useWishlistStore((state) =>
    product ? state.isFavorite(product.id) : false
  );

  const loadProduct = useCallback(async () => {
    if (!productId) {
      setError("Product identifier is missing.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const fetched = await catalogService.getProductById(productId);
      setProduct(fetched);
      setSelectedColor(fetched.colors?.[0]);
      setSelectedSize(fetched.sizes?.[0]);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (cachedProduct) {
      setProduct(cachedProduct);
      setSelectedColor((prev) => prev ?? cachedProduct.colors?.[0]);
      setSelectedSize((prev) => prev ?? cachedProduct.sizes?.[0]);
      setIsLoading(false);
      return;
    }
    void loadProduct();
  }, [cachedProduct, loadProduct]);

  if (isLoading) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-white dark:bg-slate-950 items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="text-xs text-gray-500 dark:text-slate-400 mt-3 font-semibold">
          Loading product details...
        </Text>
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-white dark:bg-slate-950">
        <View className="px-5 py-3">
          <AnimatedPressable
            scaleTo={0.9}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            className="w-11 h-11 rounded-full bg-gray-100 dark:bg-slate-800 items-center justify-center"
          >
            <Feather name="arrow-left" size={18} color={isDark ? "#F8FAFC" : "#1F2937"} />
          </AnimatedPressable>
        </View>
        <ErrorState
          title="Product Unavailable"
          message={error || "We could not find this product."}
          onRetry={() => void loadProduct()}
        />
      </SafeAreaView>
    );
  }

  const maxQuantity = getEffectiveMaxQuantity(product);
  const isOutOfStock = !product.inStock || maxQuantity <= 0;
  const isAtMax = quantity >= maxQuantity;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, selectedColor, selectedSize);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2200);
  };

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white dark:bg-slate-950">
      {/* Top Floating Navbar */}
      <View className="flex-row items-center justify-between px-5 py-2.5 z-20 border-b border-gray-100 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <AnimatedPressable
          scaleTo={0.9}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          className="w-11 h-11 rounded-full bg-gray-100 dark:bg-slate-800 items-center justify-center border border-gray-200/50 dark:border-slate-700/60 shadow-sm"
        >
          <Feather name="arrow-left" size={18} color={isDark ? "#F8FAFC" : "#1F2937"} />
        </AnimatedPressable>

        <Text className="text-sm font-black text-gray-900 dark:text-white tracking-tight" numberOfLines={1}>
          Product Details
        </Text>

        <View className="flex-row items-center">
          <AnimatedHeart
            isFavorite={isFavorite}
            onToggle={() => toggleWishlist(product)}
            size={18}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/(tabs)/cart" as any)}
            accessibilityRole="button"
            accessibilityLabel={`Open shopping cart with ${totalCartItems} items`}
            className="w-11 h-11 items-center justify-center rounded-full bg-gray-100 dark:bg-slate-800 relative ms-2.5 border border-gray-200/60 dark:border-slate-700/60 shadow-sm"
          >
            <Feather name="shopping-bag" size={18} color={isDark ? "#F8FAFC" : "#1F2937"} />
            {totalCartItems > 0 && (
              <View className="absolute -top-1 -end-1 bg-blue-600 rounded-full min-w-[18px] h-[18px] items-center justify-center px-1 shadow-sm">
                <Text className="text-white text-[10px] font-black">
                  {totalCartItems > 99 ? "99+" : totalCartItems}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Main Product Hero Image */}
        <View className="w-full h-80 bg-gray-50 dark:bg-slate-900 relative overflow-hidden">
          <SafeImage
            uri={product.images[selectedImage] || product.images[0]}
            className="w-full h-full"
            resizeMode="cover"
            fallbackIconSize={40}
          />
          {product.discountPercentage && (
            <View className="absolute top-4 start-5 bg-red-500/95 backdrop-blur-md px-3 py-1 rounded-full shadow-sm">
              <Text className="text-white text-xs font-black tracking-wider">
                {product.discountPercentage}% OFF
              </Text>
            </View>
          )}
        </View>

        {/* Gallery Thumbnails */}
        {product.images.length > 1 && (
          <View className="flex-row px-5 py-3.5 bg-gray-50/50 dark:bg-slate-900/50">
            {product.images.map((imgUri, index) => (
              <AnimatedPressable
                key={index}
                scaleTo={0.93}
                onPress={() => setSelectedImage(index)}
                accessibilityRole="button"
                accessibilityLabel={`Select product image ${index + 1}`}
                className={`w-16 h-16 rounded-2xl overflow-hidden me-3 border-2 ${
                  selectedImage === index
                    ? "border-blue-600 shadow-sm"
                    : "border-transparent dark:border-slate-800 opacity-70"
                }`}
              >
                <SafeImage uri={imgUri} className="w-full h-full" />
              </AnimatedPressable>
            ))}
          </View>
        )}

        {/* Details Section */}
        <View className="p-6">
          <Text className="text-xs uppercase font-black text-blue-600 dark:text-blue-400 tracking-widest mb-1.5">
            {product.category}
          </Text>
          <Text className="text-2xl font-black text-gray-900 dark:text-white leading-tight mb-2.5">
            {product.title}
          </Text>

          {/* Rating & Stock Pill */}
          <View className="flex-row items-center justify-between mb-5">
            <StarRating rating={product.rating} reviewsCount={product.reviewsCount} size={16} />
            <View
              className={`flex-row items-center px-3 py-1 rounded-full border ${
                isOutOfStock
                  ? "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900"
                  : "bg-green-50 dark:bg-green-950/40 border-green-200/60 dark:border-green-800"
              }`}
            >
              <View
                className={`w-2 h-2 rounded-full me-2 ${
                  isOutOfStock ? "bg-red-500" : "bg-green-500"
                }`}
              />
              <Text
                className={`text-xs font-bold ${
                  isOutOfStock
                    ? "text-red-600 dark:text-red-400"
                    : "text-green-700 dark:text-green-400"
                }`}
              >
                {isOutOfStock ? "Out of Stock" : `In Stock (${maxQuantity} max)`}
              </Text>
            </View>
          </View>

          {/* Price */}
          <View className="flex-row items-baseline mb-6">
            <Text className="text-3xl font-black text-gray-900 dark:text-white me-2.5 tracking-tight">
              {formatCurrency(product.price)}
            </Text>
            {product.originalPrice && (
              <Text className="text-base text-gray-400 dark:text-slate-500 line-through">
                {formatCurrency(product.originalPrice)}
              </Text>
            )}
          </View>

          {/* Color Selection */}
          {product.colors && product.colors.length > 0 && (
            <View className="mb-6">
              <Text className="text-xs font-extrabold text-gray-400 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                Select Finish
              </Text>
              <View className="flex-row">
                {product.colors.map((color, idx) => (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.8}
                    onPress={() => setSelectedColor(color)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedColor === color }}
                    accessibilityLabel={`Select color ${color}`}
                    className={`w-11 h-11 rounded-full me-3.5 items-center justify-center border-2 ${
                      selectedColor === color ? "border-blue-600" : "border-gray-200 dark:border-slate-700"
                    }`}
                  >
                    <View
                      className="w-7 h-7 rounded-full shadow-inner"
                      style={{ backgroundColor: color }}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Size Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <View className="mb-6">
              <Text className="text-xs font-extrabold text-gray-400 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                Select Size
              </Text>
              <View className="flex-row flex-wrap">
                {product.sizes.map((size, idx) => (
                  <AnimatedPressable
                    key={idx}
                    scaleTo={0.92}
                    onPress={() => setSelectedSize(size)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedSize === size }}
                    accessibilityLabel={`Select size ${size}`}
                    className={`px-4 py-2.5 min-h-[44px] justify-center rounded-2xl me-2.5 mb-2.5 border ${
                      selectedSize === size
                        ? "bg-blue-600 border-blue-600 shadow-sm"
                        : "bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        selectedSize === size ? "text-white" : "text-gray-800 dark:text-slate-200"
                      }`}
                    >
                      {size}
                    </Text>
                  </AnimatedPressable>
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          <View className="mb-10">
            <Text className="text-xs font-extrabold text-gray-400 dark:text-slate-400 uppercase tracking-wider mb-2">
              Overview
            </Text>
            <Text className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed font-normal">
              {product.description}
            </Text>
          </View>
        </View>

        <View className="h-28" />
      </ScrollView>

      {/* Floating Glass Bottom Bar */}
      <View
        className="px-5 py-3 border-t border-gray-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 flex-row items-center"
        style={Platform.OS === "web" ? ({ backdropFilter: "blur(20px)" } as any) : {}}
      >
        {/* Quantity selector */}
        <View className="flex-row items-center bg-gray-100 dark:bg-slate-800 rounded-2xl px-2 py-1 me-3 border border-transparent dark:border-slate-700">
          <AnimatedPressable
            scaleTo={0.88}
            disabled={quantity <= 1 || isOutOfStock}
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
            accessibilityRole="button"
            accessibilityLabel="Decrease quantity"
            className="w-11 h-11 items-center justify-center rounded-xl bg-white dark:bg-slate-700 shadow-sm"
          >
            <Feather name="minus" size={14} color={isDark ? "#FFFFFF" : "#1F2937"} />
          </AnimatedPressable>
          <Text className="text-sm font-bold text-gray-900 dark:text-white mx-3">
            {quantity}
          </Text>
          <AnimatedPressable
            scaleTo={0.88}
            disabled={isAtMax || isOutOfStock}
            onPress={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
            accessibilityRole="button"
            accessibilityLabel="Increase quantity"
            className={`w-11 h-11 items-center justify-center rounded-xl shadow-sm ${
              isAtMax || isOutOfStock
                ? "bg-gray-200 dark:bg-slate-800 opacity-50"
                : "bg-white dark:bg-slate-700"
            }`}
          >
            <Feather name="plus" size={14} color={isDark ? "#FFFFFF" : "#1F2937"} />
          </AnimatedPressable>
        </View>

        {/* Add to Cart button */}
        <AnimatedPressable
          scaleTo={0.96}
          disabled={isOutOfStock}
          onPress={addedNotice ? () => router.push("/(tabs)/cart" as any) : handleAddToCart}
          accessibilityRole="button"
          accessibilityLabel={
            isOutOfStock
              ? "Out of stock"
              : addedNotice
              ? "Added to cart, tap to view cart"
              : `Add ${quantity} to bag`
          }
          className={`flex-1 min-h-[48px] py-3.5 rounded-2xl flex-row items-center justify-center shadow-lg ${
            isOutOfStock
              ? "bg-gray-300 dark:bg-slate-800"
              : addedNotice
              ? "bg-green-600 shadow-green-200 dark:shadow-none"
              : "bg-blue-600 shadow-blue-200 dark:shadow-none"
          }`}
        >
          <Feather
            name={isOutOfStock ? "slash" : addedNotice ? "check-circle" : "shopping-bag"}
            size={18}
            color="#FFFFFF"
          />
          <Text className="text-white text-sm font-black ms-2.5 tracking-tight">
            {isOutOfStock
              ? "Out of Stock"
              : addedNotice
              ? "Added! Tap to View Cart"
              : `Add to Bag • ${formatCurrency(product.price * quantity)}`}
          </Text>
        </AnimatedPressable>
      </View>
    </SafeAreaView>
  );
}
