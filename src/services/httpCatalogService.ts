import { Category, Product } from "../types";
import { ApiClient, apiClient } from "./apiClient";
import { CatalogQueryParams, ICatalogService } from "./types";

export class HttpCatalogService implements ICatalogService {
  constructor(private readonly client: ApiClient = apiClient) {}

  async getCategories(signal?: AbortSignal): Promise<Category[]> {
    const res = await this.client.get<{ categories: Category[] }>("/categories", {
      signal,
    });
    return res.categories;
  }

  async getProducts(
    params?: CatalogQueryParams,
    signal?: AbortSignal
  ): Promise<Product[]> {
    const searchParams = new URLSearchParams();
    if (params?.categoryId && params.categoryId !== "all") {
      searchParams.set("category", params.categoryId);
    }
    if (params?.query && params.query.trim()) {
      searchParams.set("q", params.query.trim());
    }
    const qs = searchParams.toString();
    const path = qs ? `/products?${qs}` : "/products";
    const res = await this.client.get<{ products: Product[]; total: number }>(
      path,
      { signal }
    );
    return res.products;
  }

  async getProductById(id: string, signal?: AbortSignal): Promise<Product> {
    const res = await this.client.get<{ product: Product }>(
      `/products/${encodeURIComponent(id.trim())}`,
      { signal }
    );
    return res.product;
  }
}
