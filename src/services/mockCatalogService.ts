import { CATEGORIES, PRODUCTS } from "../data/mockData";
import { buildSafeSearchRegex } from "../domain/validators";
import { Category, Product } from "../types";
import { AppApiError } from "./apiClient";
import { CatalogQueryParams, ICatalogService } from "./types";

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new AppApiError("TIMEOUT", "Request was cancelled", 504);
  }
}

export class MockCatalogService implements ICatalogService {
  async getCategories(signal?: AbortSignal): Promise<Category[]> {
    throwIfAborted(signal);
    return [...CATEGORIES].sort(
      (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
    );
  }

  async getProducts(
    params?: CatalogQueryParams,
    signal?: AbortSignal
  ): Promise<Product[]> {
    throwIfAborted(signal);

    const categoryId = params?.categoryId?.trim();
    const searchRegex = params?.query
      ? buildSafeSearchRegex(params.query)
      : null;

    return PRODUCTS.filter((product) => {
      const matchesCategory =
        !categoryId || categoryId === "all" || product.category === categoryId;

      if (!matchesCategory) return false;
      if (!searchRegex) return true;

      return (
        searchRegex.test(product.title) ||
        searchRegex.test(product.description) ||
        searchRegex.test(product.category)
      );
    });
  }

  async getProductById(id: string, signal?: AbortSignal): Promise<Product> {
    throwIfAborted(signal);
    const trimmedId = id.trim();
    const product = PRODUCTS.find((p) => p.id === trimmedId);
    if (!product) {
      throw new AppApiError(
        "NOT_FOUND",
        `Product with id "${trimmedId}" was not found`,
        404
      );
    }
    return product;
  }
}
