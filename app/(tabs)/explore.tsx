import { Feather } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState } from "../../src/components/common/EmptyState";
import { ErrorState } from "../../src/components/common/ErrorState";
import { Header } from "../../src/components/common/Header";
import { SearchBar } from "../../src/components/common/SearchBar";
import { SkeletonCard } from "../../src/components/common/SkeletonCard";
import { ProductCard } from "../../src/components/product/ProductCard";
import { buildSafeSearchRegex } from "../../src/domain/validators";
import { useDebounce } from "../../src/hooks/useDebounce";
import { useCatalogStore } from "../../src/store/catalogStore";
import { useThemeStore } from "../../src/store/themeStore";

type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

export default function ExploreScreen() {
  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("featured");
  const debouncedSearch = useDebounce(search, 250);

  const products = useCatalogStore((s) => s.products);
  const isLoading = useCatalogStore((s) => s.isLoading);
  const error = useCatalogStore((s) => s.error);
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);

  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === "dark";

  useEffect(() => {
    if (products.length === 0) {
      void fetchCatalog();
    }
  }, [products.length, fetchCatalog]);

  const filteredAndSorted = useMemo(() => {
    const regex = buildSafeSearchRegex(debouncedSearch);
    const result = regex
      ? products.filter(
          (p) =>
            regex.test(p.title) ||
            regex.test(p.description) ||
            regex.test(p.category)
        )
      : products;

    switch (sortOption) {
      case "price-asc":
        return [...result].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...result].sort((a, b) => b.price - a.price);
      case "rating":
        return [...result].sort((a, b) => b.rating - a.rating);
      default:
        return result;
    }
  }, [products, debouncedSearch, sortOption]);

  const handleNextSort = () => {
    setSortOption((prev) => {
      if (prev === "featured") return "price-asc";
      if (prev === "price-asc") return "price-desc";
      if (prev === "price-desc") return "rating";
      return "featured";
    });
  };

  if (isLoading && products.length === 0) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
        <Header title="Explore Catalog" />
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search entire catalog..." />
        <FlatList
          data={[1, 2, 3, 4]}
          keyExtractor={(item) => `explore-skeleton-${item}`}
          numColumns={2}
          contentContainerStyle={{ padding: 6, paddingBottom: 110 }}
          renderItem={() => (
            <View className="w-1/2">
              <SkeletonCard />
            </View>
          )}
        />
      </SafeAreaView>
    );
  }

  if (error && products.length === 0) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
        <Header title="Explore Catalog" />
        <ErrorState
          title="Unable to Load Catalog"
          message={error}
          onRetry={() => void fetchCatalog()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
      <Header title="Explore Catalog" />

      {/* Search Input */}
      <SearchBar value={search} onChangeText={setSearch} placeholder="Search entire catalog..." />

      {/* Filter / Sort bar */}
      <View className="flex-row items-center justify-between px-5 py-2 border-b border-gray-100 dark:border-slate-800 bg-white/70 dark:bg-slate-900/80 backdrop-blur-md">
        <Text className="text-xs text-gray-500 dark:text-slate-400 font-semibold">
          Showing {filteredAndSorted.length} products
        </Text>

        <TouchableOpacity
          onPress={handleNextSort}
          accessibilityRole="button"
          accessibilityLabel="Change sort order"
          className="flex-row items-center bg-gray-100 dark:bg-slate-800 px-3.5 py-2 min-h-[44px] rounded-full border border-gray-200/50 dark:border-slate-700/60"
        >
          <Feather name="sliders" size={12} color={isDark ? "#94A3B8" : "#4B5563"} />
          <Text className="text-xs font-bold text-gray-700 dark:text-slate-200 ms-1.5">
            {sortOption === "price-asc"
              ? "Price: Low to High"
              : sortOption === "price-desc"
              ? "Price: High to Low"
              : sortOption === "rating"
              ? "Top Rated"
              : "Featured"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      <FlatList
        data={filteredAndSorted}
        keyExtractor={(item) => item.id}
        numColumns={2}
        removeClippedSubviews
        contentContainerStyle={{ padding: 6, paddingBottom: 110, flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={() => void fetchCatalog()} />
        }
        renderItem={({ item }) => (
          <View className="w-1/2">
            <ProductCard product={item} />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search"
            title="No Results Found"
            description="We couldn't find any products matching your search query. Try another keyword!"
            actionLabel="Clear Search"
            onAction={() => setSearch("")}
          />
        }
      />
    </SafeAreaView>
  );
}
