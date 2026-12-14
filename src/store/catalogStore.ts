import { create } from "zustand";
import { buildSafeSearchRegex } from "../domain/validators";
import { catalogService, normalizeError } from "../services";
import { Category, Product } from "../types";

interface CatalogState {
  products: Product[];
  categories: Category[];
  selectedCategory: string;
  searchQuery: string;
  debouncedQuery: string;
  isLoading: boolean;
  error: string | null;
  latestRequestId: number;
  fetchCatalog: (params?: { categoryId?: string; query?: string }) => Promise<void>;
  setCategory: (categoryId: string) => void;
  setSearchQuery: (query: string) => void;
  setDebouncedQuery: (query: string) => void;
  clearFilters: () => void;
  getFilteredProducts: () => Product[];
  getProductById: (id: string) => Product | undefined;
}

let activeAbortController: AbortController | null = null;

export const useCatalogStore = create<CatalogState>((set, get) => ({
  products: [],
  categories: [],
  selectedCategory: "all",
  searchQuery: "",
  debouncedQuery: "",
  isLoading: false,
  error: null,
  latestRequestId: 0,

  fetchCatalog: async (params) => {
    if (activeAbortController) {
      activeAbortController.abort();
    }
    const controller = new AbortController();
    activeAbortController = controller;

    const requestId = get().latestRequestId + 1;
    set({ latestRequestId: requestId, isLoading: true, error: null });

    try {
      const [categories, products] = await Promise.all([
        catalogService.getCategories(controller.signal),
        catalogService.getProducts(params, controller.signal),
      ]);

      // Ignore stale responses from superseded requests
      if (get().latestRequestId !== requestId) {
        return;
      }

      set({
        categories,
        products,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      if (get().latestRequestId !== requestId || controller.signal.aborted) {
        return;
      }
      const apiErr = normalizeError(err);
      set({
        isLoading: false,
        error: apiErr.message,
      });
    } finally {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
    }
  },

  setCategory: (categoryId) => set({ selectedCategory: categoryId }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setDebouncedQuery: (query) => set({ debouncedQuery: query }),

  clearFilters: () =>
    set({
      selectedCategory: "all",
      searchQuery: "",
      debouncedQuery: "",
    }),

  getFilteredProducts: () => {
    const { products, selectedCategory, debouncedQuery, searchQuery } = get();
    const activeQuery = debouncedQuery || searchQuery;
    const regex = activeQuery ? buildSafeSearchRegex(activeQuery) : null;

    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!regex) return true;

      return (
        regex.test(product.title) ||
        regex.test(product.description) ||
        regex.test(product.category)
      );
    });
  },

  getProductById: (id) => {
    return get().products.find((p) => p.id === id);
  },
}));
