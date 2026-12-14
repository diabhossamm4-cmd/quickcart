import { PromoCode, ValidatePromoResponse } from "../types";
import { ApiClient, apiClient } from "./apiClient";
import { IPromoService } from "./types";

export class HttpPromoService implements IPromoService {
  constructor(private readonly client: ApiClient = apiClient) {}

  async validatePromo(code: string, subtotal: number): Promise<PromoCode> {
    const res = await this.client.post<ValidatePromoResponse>(
      "/promos/validate",
      {
        code: code.trim().toUpperCase(),
        subtotal,
      }
    );
    return res.promo;
  }
}
