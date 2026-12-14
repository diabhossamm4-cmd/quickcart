import { useRouter } from "expo-router";
import React, { useEffect, useMemo } from "react";
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState } from "../../src/components/common/EmptyState";
import { ErrorState } from "../../src/components/common/ErrorState";
import { Header } from "../../src/components/common/Header";
import { SearchBar } from "../../src/components/common/SearchBar";
import { SkeletonCard } from "../../src/components/common/SkeletonCard";
import { BannerCarousel } from "../../src/components/home/BannerCarousel";
import { CategoryPill } from "../../src/components/product/CategoryPill";
import { ProductCard } from "../../src/components/product/ProductCard";
import { useDebounce } from "../../src/hooks/useDebounce";
import { useCatalogStore } from "../../src/store/catalogStore";

export default function HomeScreen() {
  const router = useRouter();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);
  const selectedCategory = useCatalogStore((s) => s.selectedCategory);
  const searchQuery = useCatalogStore((s) => s.searchQuery);
  const debouncedQuery = useCatalogStore((s) => s.debouncedQuery);
  const isLoading = useCatalogStore((s) => s.isLoading);
  const error = useCatalogStore((s) => s.error);
  const fetchCatalog = useCatalogStore((s) => s.fetchCatalog);
  const setCategory = useCatalogStore((s) => s.setCategory);
  const setSearchQuery = useCatalogStore((s) => s.setSearchQuery);
  const setDebouncedQuery = useCatalogStore((s) => s.setDebouncedQuery);
  const clearFilters = useCatalogStore((s) => s.clearFilters);
  const getFilteredProducts = useCatalogStore((s) => s.getFilteredProducts);

  const debouncedInput = useDebounce(searchQuery, 250);

  useEffect(() => {
    setDebouncedQuery(debouncedInput);
  }, [debouncedInput, setDebouncedQuery]);

  useEffect(() => {
    if (products.length === 0) {
      void fetchCatalog();
    }
  }, [products.length, fetchCatalog]);

  const filteredProducts = useMemo(
    () => getFilteredProducts(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, selectedCategory, debouncedQuery, searchQuery]
  );

  const handleCategorySelect = (categoryId: string) => {
    if (categoryId === selectedCategory && categoryId !== "all") {
      setCategory("all");
    } else {
      setCategory(categoryId);
    }
  };

  const renderHeader = () => (
    <View>
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
      <BannerCarousel />

      {/* Categories Bar */}
      <View className="my-2.5">
        <View className="flex-row items-center justify-between px-5 mb-2.5">
          <Text className="text-base font-extrabold text-gray-900 dark:text-white tracking-tight">
            Categories
          </Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push("/(tabs)/explore" as any)}
            accessibilityRole="button"
            accessibilityLabel="See all products"
            className="py-2 px-1 min-h-[44px] justify-center"
          >
            <Text className="text-xs font-bold text-blue-600 dark:text-blue-400">
              See All
            </Text>
          </TouchableOpacity>
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          renderItem={({ item }) => (
            <CategoryPill
              category={item}
              isSelected={selectedCategory === item.id}
              onSelect={() => handleCategorySelect(item.id)}
            />
          )}
        />
      </View>

      {/* Section Header */}
      <View className="flex-row items-center justify-between px-5 mt-3 mb-1">
        <Text className="text-base font-extrabold text-gray-900 dark:text-white tracking-tight">
          {selectedCategory === "all"
            ? "Curated Collection"
            : `${selectedCategory.toUpperCase()} Items`}
        </Text>
        <Text className="text-xs font-semibold text-gray-400 dark:text-slate-400">
          {filteredProducts.length} items
        </Text>
      </View>
    </View>
  );

  if (isLoading && products.length === 0) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-gray-50/60 dark:bg-slate-950">
        <Header title="QuickCart" />
        <FlatList
          data={[1, 2, 3, 4]}
          keyExtractor={(item) => `skeleton-${item}`}
          numColumns={2}
          ListHeaderComponent={<SearchBar value={searchQuery} onChangeText={setSearchQuery} />}
          contentContainerStyle={{ paddingHorizontal: 6, paddingBottom: 110 }}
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
        <Header title="QuickCart" />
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
      <Header title="QuickCart" />

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={{ paddingHorizontal: 6, paddingBottom: 110, flexGrow: 1 }}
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
            title="No Products Found"
            description="No products match your current search or category filter."
            actionLabel="Clear Filters"
            onAction={clearFilters}
          />
        }
      />
    </SafeAreaView>
  );
}
