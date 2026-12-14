import { Category, CreateOrderRequest, Order, Product, PromoCode } from "../types";

export interface CatalogQueryParams {
  categoryId?: string;
  query?: string;
}

export interface ICatalogService {
  getCategories(signal?: AbortSignal): Promise<Category[]>;
  getProducts(params?: CatalogQueryParams, signal?: AbortSignal): Promise<Product[]>;
  getProductById(id: string, signal?: AbortSignal): Promise<Product>;
}

export interface PromoSyncValidationResult {
  success: boolean;
  message: string;
  promo?: PromoCode;
}

export interface IPromoService {
  validatePromo(code: string, subtotal: number): Promise<PromoCode>;
  /** Optional synchronous fast-path for legacy UI callers */
  validatePromoSync?(code: string, subtotal: number): PromoSyncValidationResult;
}

export interface IOrderService {
  createOrder(payload: CreateOrderRequest): Promise<Order>;
  getOrders(): Promise<Order[]>;
  getOrderById(orderId: string): Promise<Order>;
}
