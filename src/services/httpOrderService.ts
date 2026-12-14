import { CreateOrderRequest, CreateOrderResponse, Order } from "../types";
import { ApiClient, apiClient } from "./apiClient";
import { IOrderService } from "./types";

export class HttpOrderService implements IOrderService {
  constructor(private readonly client: ApiClient = apiClient) {}

  async createOrder(payload: CreateOrderRequest): Promise<Order> {
    const res = await this.client.post<CreateOrderResponse>("/orders", payload);
    return res.order;
  }

  async getOrders(): Promise<Order[]> {
    const res = await this.client.get<{ orders: Order[] }>("/orders");
    return res.orders;
  }

  async getOrderById(orderId: string): Promise<Order> {
    const res = await this.client.get<{ order: Order }>(
      `/orders/${encodeURIComponent(orderId.trim())}`
    );
    return res.order;
  }
}
