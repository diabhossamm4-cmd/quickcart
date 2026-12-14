import { PROMO_CODES } from "../data/mockData";
import { toCents } from "../domain/pricing";
import { validatePromoInput } from "../domain/validators";
import { PromoCode } from "../types";
import { AppApiError } from "./apiClient";
import { IPromoService, PromoSyncValidationResult } from "./types";

export class MockPromoService implements IPromoService {
  validatePromoSync(code: string, subtotal: number): PromoSyncValidationResult {
    const inputCheck = validatePromoInput(code);
    if (!inputCheck.valid) {
      return {
        success: false,
        message: inputCheck.error || "Invalid promo code",
      };
    }

    const promo = PROMO_CODES.find(
      (p) => p.code.trim().toUpperCase() === inputCheck.normalized
    );
    if (!promo) {
      return { success: false, message: "Invalid promo code" };
    }

    if (promo.expiresAt) {
      const expiryMs = Date.parse(promo.expiresAt);
      if (!Number.isNaN(expiryMs) && Date.now() > expiryMs) {
        return { success: false, message: "This promo code has expired" };
      }
    }

    if (promo.minSpend !== undefined && toCents(subtotal) < toCents(promo.minSpend)) {
      return {
        success: false,
        message: `Minimum spend of $${promo.minSpend} required for this code`,
      };
    }

    const pct = Math.round(promo.discountRate * 100);
    return {
      success: true,
      message: `Code applied! ${pct}% off`,
      promo,
    };
  }

  async validatePromo(code: string, subtotal: number): Promise<PromoCode> {
    const result = this.validatePromoSync(code, subtotal);
    if (!result.success || !result.promo) {
      throw new AppApiError("INVALID_PROMO", result.message, 400, {
        promoCode: result.message,
      });
    }
    return result.promo;
  }
}
