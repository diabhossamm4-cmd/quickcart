import { APP_CONFIG } from "../config/appConfig";
import { HttpCatalogService } from "./httpCatalogService";
import { HttpOrderService } from "./httpOrderService";
import { HttpPromoService } from "./httpPromoService";
import { MockCatalogService } from "./mockCatalogService";
import { MockOrderService } from "./mockOrderService";
import { MockPromoService } from "./mockPromoService";
import { ICatalogService, IOrderService, IPromoService } from "./types";

export { ApiClient, apiClient, AppApiError, isAppApiError, normalizeError } from "./apiClient";
export type {
  CatalogQueryParams,
  ICatalogService,
  IOrderService,
  IPromoService,
  PromoSyncValidationResult,
} from "./types";

const useMock = APP_CONFIG.useMockApi;

export const catalogService: ICatalogService = useMock
  ? new MockCatalogService()
  : new HttpCatalogService();

export const promoService: IPromoService = useMock
  ? new MockPromoService()
  : new HttpPromoService();

export const orderService: IOrderService = useMock
  ? new MockOrderService()
  : new HttpOrderService();
