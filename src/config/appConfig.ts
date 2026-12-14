/**
 * Central application configuration for QuickCart.
 * Environment variables prefixed with EXPO_PUBLIC_ are inlined by Expo at build time.
 */
export const APP_CONFIG = {
  /** Toggle between offline Mock*Service implementations and live HTTP REST services */
  useMockApi: process.env.EXPO_PUBLIC_USE_MOCK_API !== "false",
  /** Base URL for the REST API (versioned v1) */
  apiBaseUrl:
    process.env.EXPO_PUBLIC_API_URL || "https://api.quickcart.example.com/api/v1",
  /** Default HTTP request timeout in milliseconds */
  apiTimeoutMs: 10_000,
  /** Maximum automatic retries for transient network/5xx errors on idempotent requests */
  apiMaxRetries: 2,
  /** Sales tax rate applied to (subtotal - discount) */
  taxRate: 0.08,
  /** Minimum subtotal required for free delivery */
  freeDeliveryThreshold: 100,
  /** Standard flat delivery fee when below freeDeliveryThreshold */
  flatDeliveryFee: 9.99,
  /** Default per-item maximum quantity cap */
  defaultMaxQuantity: 99,
  /** Currency code & display symbol */
  currency: "USD",
  currencySymbol: "$",
} as const;
