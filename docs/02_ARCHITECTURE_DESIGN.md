# QuickCart — System Architecture & Technical Design

**Document ID:** `02_ARCHITECTURE_DESIGN`  
**Related Spec:** [01_REQUIREMENTS_SPEC.md](file:///Users/mac/Documents/what%20wiil%20i%20puch%20on%20git%20hub/quickcart/docs/01_REQUIREMENTS_SPEC.md)  
**Target Stack:** React Native (Expo SDK 52, Expo Router v4), TypeScript (strict), NativeWind v4 (TailwindCSS), Zustand v5, Clean Architecture

---

## 1. Architectural Overview & Clean Architecture Boundaries

QuickCart follows a **4-layer Clean Architecture** adapted for React Native + Expo Router + Zustand. Dependencies point strictly inward/downward from Presentation to Domain/Store and via Service Interfaces to Data:

```
┌────────────────────────────────────────────────────────────────────┐
│  1. Presentation Layer (app/, src/components/, src/hooks/)         │
│     • Expo Router screens & reusable NativeWind UI components      │
│     • Reads reactive state from Zustand stores; dispatches actions │
│     • Never imports mockData or raw fetch/HTTP calls directly      │
└───────────────────────────────┬────────────────────────────────────┘
                                │ subscribes / dispatches
┌───────────────────────────────▼────────────────────────────────────┐
│  2. Application State & Domain Layer (src/store/, src/domain/)     │
│     • Zustand stores: catalogStore, cartStore, orderStore, etc.    │
│     • Pure domain calculators (integer-cent pricing, tax, totals)  │
│     • Input validators & sanitizers (address, phone, promo, query) │
└───────────────────────────────┬────────────────────────────────────┘
                                │ calls abstract interfaces
┌───────────────────────────────▼────────────────────────────────────┐
│  3. Service & API Client Layer (src/services/)                     │
│     • Interfaces: ICatalogService, IOrderService, IPromoService    │
│     • Implementations: Mock*Service (dev/offline) & Http*Service   │
│     • Unified ApiClient (timeout, retry, error normalization)      │
└───────────────────────────────┬────────────────────────────────────┘
                                │ reads / transforms
┌───────────────────────────────▼────────────────────────────────────┐
│  4. Data & Persistence Layer (src/data/, storageAdapter)           │
│     • Mock fixtures (src/data/mockData.ts)                         │
│     • Cross-platform storage adapter (AsyncStorage / localStorage) │
└────────────────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions
1. **Service Abstraction (`Mock` vs `Http`):** All data access goes through typed service interfaces (`ICatalogService`, `IPromoService`, `IOrderService`). A service factory (`src/services/index.ts`) switches between `Mock*Service` and `Http*Service` via environment config (`EXPO_PUBLIC_USE_MOCK_API`), eliminating direct `mockData` imports in UI or stores.
2. **Cross-Platform Persistence:** Replace the current `window.localStorage`-only adapter in `src/store/cartStore.ts` with a unified `storageAdapter` backed by `@react-native-async-storage/async-storage` on iOS/Android and `localStorage` on Web.
3. **Integer-Cent Monetary Arithmetic:** All financial calculations (`subtotal`, `discount`, `tax`, `shipping`/`deliveryFee`, `total`) operate in integer cents internally (e.g., `Math.round(amount * 100)`) and convert back via `cents / 100` to eliminate IEEE-754 floating-point drift.
4. **Immutable Order Snapshots:** Completed orders store `OrderItemSnapshot[]` (capturing `productId`, `title`, `unitPrice`, `quantity`, `selectedColor`, `selectedSize`, `imageUrl` at purchase time) so future catalog edits never mutate historical orders.
5. **Race-Condition-Safe Search & Filtering:** `catalogStore` tracks an incrementing `requestId` (and `AbortController` for HTTP) so rapid category switching or typing never renders stale out-of-order results.

---

## 2. Tech Stack & External Dependencies

### Existing Stack (from `package.json`)
| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Runtime & Framework** | Expo / React Native | `~52.0.0` / `0.76.5` | Cross-platform iOS, Android, Web runtime |
| **Navigation** | `expo-router` | `~4.0.0` | File-based routing (`(tabs)`, `product/[id]`, `checkout`, `order-confirmation`, `orders`) |
| **Language** | TypeScript | `~5.3.3` (`strict: true`) | Static type safety across entities, stores, and services |
| **Styling** | `nativewind` + `tailwindcss` | `^4.2.7` / `^3.4.19` | Utility-first styling with dark mode & RTL logical properties |
| **State Management** | `zustand` | `^5.0.1` | Single source of truth for catalog, cart, orders, wishlist, theme |
| **Animations & UI** | `react-native-reanimated`, `@expo/vector-icons` | `~3.16.1`, `^14.0.0` | 60 FPS transitions, skeletons, Feather/Ionicons |

### Recommended Additional Dependencies
| Package | Purpose | Notes |
| :--- | :--- | :--- |
| `@react-native-async-storage/async-storage` | Native persistent storage for Zustand `persist` middleware | **Required** for AC-3.3.1 & NFR 3.4 on iOS/Android (`npx expo install @react-native-async-storage/async-storage`). |
| `expo-image` *(optional)* | High-performance disk/memory image caching & blurhash placeholders | Recommended for NFR 3.1 image optimization & graceful fallback on broken URLs. |
| `@shopify/flash-list` *(optional)* | Recycled list rendering for large product catalogs | Optional drop-in upgrade over `FlatList` if catalog scales past 200+ items. |

---

## 3. Data Models & Entity Schemas

All domain models live in `src/types/index.ts` (or split into `src/types/catalog.ts`, `cart.ts`, `order.ts`, re-exported from `src/types/index.ts`).

### 3.1 Entity Relationship Diagram

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : classifies
    PRODUCT ||--o{ CART_ITEM : referenced_by
    PROMO_CODE ||--o| CART_STATE : applied_to
    ORDER ||--|{ ORDER_ITEM_SNAPSHOT : contains
    ORDER }o--|| DELIVERY_ADDRESS : ships_to
    ORDER }o--|| PAYMENT_METHOD_SUMMARY : paid_with
    ORDER ||--|| ORDER_FINANCIAL_SUMMARY : records
```

### 3.2 Core TypeScript Schemas

```typescript
// --- Catalog Entities ---

export interface Category {
  id: string;
  name: string;
  icon: string;
  sortOrder?: number;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;              // Current unit price in USD (2 decimal places)
  originalPrice?: number;     // Pre-discount MSRP
  discountPercentage?: number;
  rating: number;             // 0.0 - 5.0
  reviewsCount: number;
  category: string;           // Foreign key -> Category.id
  images: string[];
  inStock: boolean;
  stock?: number;             // Optional inventory count; default cap = 99
  maxQuantity?: number;       // Per-order cap; effective cap = min(stock ?? 99, maxQuantity ?? 99)
  colors?: string[];
  sizes?: string[];
  isFeatured?: boolean;
}

// --- Cart Entities ---

export interface CartItem {
  id: string;                 // Composite key: `${product.id}-${color ?? 'default'}-${size ?? 'default'}`
  product: Product;
  quantity: number;           // Integer >= 1 and <= effectiveMaxQuantity
  selectedColor?: string;
  selectedSize?: string;
}

export interface PromoCode {
  code: string;               // Uppercase trimmed code, e.g. "QUICK15"
  discountRate: number;       // 0.0 - 1.0 (e.g. 0.15 = 15%)
  minSpend?: number;          // Optional minimum subtotal required
  expiresAt?: string;         // ISO-8601 timestamp
}

export interface OrderSummaryType {
  subtotal: number;           // Sum of (item.price * item.quantity)
  discount: number;           // >= 0, capped at subtotal
  deliveryFee: number;        // 0 if subtotal === 0 or subtotal >= freeDeliveryThreshold
  tax: number;                // Calculated on max(0, subtotal - discount)
  total: number;              // subtotal - discount + tax + deliveryFee
  taxRate: number;            // Applied tax rate (e.g. 0.08 or 0.14)
}

// --- Checkout & Order Entities ---

export type PaymentMethodType = "apple-pay" | "card" | "cash";

export interface PaymentMethodSelection {
  type: PaymentMethodType;
  label: string;              // Masked/safe display label ONLY, e.g. "Card •••• 4242" or "Cash on Delivery"
  last4?: string;             // Optional 4-digit suffix for card display; NEVER store PAN/CVV
}

export interface DeliveryAddress {
  id: string;
  fullName: string;           // Min 2 chars (trimmed)
  title?: string;             // e.g. "Home", "Office"
  streetAddress: string;      // Min 5 chars (trimmed)
  city: string;               // Non-empty (trimmed)
  phone: string;              // 8-15 digits (normalized)
  notes?: string;             // Optional delivery instructions
  isDefault: boolean;
}

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItemSnapshot {
  lineItemId: string;         // CartItem.id at checkout
  productId: string;
  title: string;              // Snapshot of product.title
  unitPrice: number;          // Snapshot of product.price at purchase time
  quantity: number;
  lineTotal: number;          // round2(unitPrice * quantity)
  imageUrl?: string;          // Primary thumbnail URL
  selectedColor?: string;
  selectedSize?: string;
}

export interface Order {
  orderId: string;            // Unique ID, e.g. "QC-20261214-8F3A"
  createdAt: string;          // ISO-8601 timestamp
  estimatedDelivery: string;  // e.g. "25-35 mins" or ISO timestamp
  status: OrderStatus;
  items: OrderItemSnapshot[];
  itemCount: number;          // Total units across all items
  shippingAddress: DeliveryAddress;
  paymentMethod: PaymentMethodSelection;
  promoCode?: string | null;
  summary: OrderSummaryType;
}
```

### 3.3 Validation Rules & Constraints
| Entity / Field | Rule | Enforcement Layer |
| :--- | :--- | :--- |
| `CartItem.quantity` | `1 <= quantity <= min(product.stock ?? 99, 99)`; setting `<= 0` removes item | `cartStore` |
| `SearchQuery` | `query.trim()`, case-insensitive, regex-metacharacters escaped via `escapeRegExp` | `catalogStore` / `validators.ts` |
| `DeliveryAddress.fullName` | Trimmed length `>= 2` | `validators.ts` + Checkout UI |
| `DeliveryAddress.streetAddress` | Trimmed length `>= 5` | `validators.ts` + Checkout UI |
| `DeliveryAddress.city` | Trimmed length `>= 1` | `validators.ts` + Checkout UI |
| `DeliveryAddress.phone` | Normalized digits count `8..15` (`/^\+?[0-9]{8,15}$/` after stripping spaces/dashes) | `validators.ts` + Checkout UI |
| `PaymentMethodSelection` | Must be a valid `PaymentMethodType`; no raw PAN or CVV ever stored or logged | `validators.ts` + `orderService` |
| `OrderSummaryType` | `subtotal - discount >= 0`; `subtotal === 0 => deliveryFee = 0, tax = 0, total = 0` | `pricing.ts` (integer-cent math) |

---

## 4. API Endpoints & Service Contracts

All network/mock calls flow through `ApiClient` (`src/services/apiClient.ts`) and typed service interfaces so the app is backend-ready while running offline with `Mock*Service`.

### 4.1 Unified Error Contract

```typescript
export type ApiErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "OUT_OF_STOCK"
  | "EMPTY_CART"
  | "INVALID_PROMO"
  | "SERVER_ERROR";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  status: number;
  fieldErrors?: Record<string, string>;
}
```

### 4.2 REST API Endpoints & Service Methods

| Method | Route | Service Method | Request Payload / Query | Success Response (`200` / `201`) | Error Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/categories` | `catalogService.getCategories()` | — | `{ categories: Category[] }` | `500 SERVER_ERROR`, `504 TIMEOUT` |
| `GET` | `/api/v1/products` | `catalogService.getProducts(params)` | `?category=electronics&q=headphones` | `{ products: Product[], total: number }` | `400 VALIDATION_ERROR`, `500 SERVER_ERROR`, `504 TIMEOUT` |
| `GET` | `/api/v1/products/:id` | `catalogService.getProductById(id)` | Path param: `id` | `{ product: Product }` | `404 NOT_FOUND`, `500 SERVER_ERROR` |
| `POST` | `/api/v1/promos/validate` | `promoService.validatePromo(req)` | `{ code: string, subtotal: number }` | `{ valid: true, promo: PromoCode, discountAmount: number }` | `400 INVALID_PROMO` (not found / minSpend unmet) |
| `POST` | `/api/v1/orders` | `orderService.createOrder(req)` | `CreateOrderRequest` (below) | `201 { order: Order }` | `400 EMPTY_CART`, `400 VALIDATION_ERROR`, `409 OUT_OF_STOCK`, `500 SERVER_ERROR` |
| `GET` | `/api/v1/orders` | `orderService.getOrders()` | — | `{ orders: Order[] }` (reverse chronological) | `500 SERVER_ERROR`, `504 TIMEOUT` |
| `GET` | `/api/v1/orders/:orderId` | `orderService.getOrderById(orderId)` | Path param: `orderId` | `{ order: Order }` | `404 NOT_FOUND`, `500 SERVER_ERROR` |

#### `CreateOrderRequest` & `CreateOrderResponse` Contract

```typescript
export interface CreateOrderRequest {
  items: Array<{
    productId: string;
    quantity: number;
    selectedColor?: string;
    selectedSize?: string;
  }>;
  shippingAddress: DeliveryAddress;
  paymentMethod: PaymentMethodSelection;
  promoCode?: string | null;
}

export interface CreateOrderResponse {
  order: Order; // Server/service computes authoritative prices, snapshots, orderId, timestamp
}
```

### 4.3 Service Interfaces (`src/services/types.ts`)

```typescript
export interface ICatalogService {
  getCategories(signal?: AbortSignal): Promise<Category[]>;
  getProducts(
    params?: { categoryId?: string; query?: string },
    signal?: AbortSignal
  ): Promise<Product[]>;
  getProductById(id: string, signal?: AbortSignal): Promise<Product>;
}

export interface IPromoService {
  validatePromo(code: string, subtotal: number): Promise<PromoCode>;
}

export interface IOrderService {
  createOrder(payload: CreateOrderRequest): Promise<Order>;
  getOrders(): Promise<Order[]>;
  getOrderById(orderId: string): Promise<Order>;
}
```

---

## 5. State Management & Folder Structure

### 5.1 Zustand Store Architecture

| Store | File | Persisted? | Responsibilities |
| :--- | :--- | :--- | :--- |
| `useCatalogStore` | `src/store/catalogStore.ts` | No | `products`, `categories`, `selectedCategory`, `searchQuery`, `debouncedQuery`, `isLoading`, `error`, `fetchCatalog()`, `setCategory()`, `setSearchQuery()`, `clearFilters()`, `getFilteredProducts()`. Uses `latestRequestId` to prevent stale async overwrites. |
| `useCartStore` | `src/store/cartStore.ts` | Yes (`quickcart-cart-storage`) | `items`, `activePromo`, `addToCart()`, `removeFromCart()`, `updateQuantity()`, `clearCart()`, `applyPromoCode()` (via `promoService`), `removePromoCode()`, `getTotalCount()`, `getSummary()`. Enforces `maxQuantity` and `<= 0` auto-removal. |
| `useOrderStore` | `src/store/orderStore.ts` | Yes (`quickcart-orders-storage`) | `orders` (newest first), `lastConfirmedOrder`, `isSubmitting`, `submitError`, `placeOrder(address, payment)` (validates, calls `orderService.createOrder`, prepends to `orders`, clears `cartStore`), `getOrderById(id)`. |
| `useWishlistStore` | `src/store/wishlistStore.ts` | Yes (`quickcart-wishlist-storage`) | Existing wishlist IDs & toggle actions, migrated to `storageAdapter`. |
| `useThemeStore` | `src/store/themeStore.ts` | Yes (`quickcart-theme-storage`) | Existing light/dark theme preference, migrated to `storageAdapter`. |

### 5.2 Checkout & Order Flow Sequence

```mermaid
sequenceDiagram
    actor User
    participant CheckoutUI as Checkout Screen
    participant Validator as Domain Validators
    participant OrderStore as useOrderStore
    participant OrderSvc as IOrderService
    participant CartStore as useCartStore
    participant ConfirmUI as Order Confirmation

    User->>CheckoutUI: Taps "Place Order"
    CheckoutUI->>Validator: validateAddress(addr) & validatePayment(pm)
    alt Invalid fields
        Validator-->>CheckoutUI: fieldErrors
        CheckoutUI-->>User: Render inline field errors
    else Valid fields
        CheckoutUI->>OrderStore: placeOrder(addr, pm)
        OrderStore->>OrderStore: Guard isSubmitting === true (prevent double submit)
        OrderStore->>CartStore: Read items & activePromo (abort if empty)
        OrderStore->>OrderSvc: createOrder(request)
        OrderSvc-->>OrderStore: Confirmed Order (with snapshots & orderId)
        OrderStore->>OrderStore: Prepend order to orders[], set lastConfirmedOrder
        OrderStore->>CartStore: clearCart()
        OrderStore-->>CheckoutUI: Return confirmed Order
        CheckoutUI->>ConfirmUI: router.replace("/order-confirmation")
    end
```

### 5.3 Recommended Folder Structure

```text
quickcart/
├── app/                              # Presentation: Expo Router screens
│   ├── _layout.tsx                   # Root stack, SafeArea, Theme, Toast/ErrorBoundary
│   ├── (tabs)/
│   │   ├── _layout.tsx               # Tab bar with live cart badge from useCartStore
│   │   ├── index.tsx                 # Home / Product Catalog (search, categories, grid)
│   │   ├── explore.tsx               # Featured / Deals discovery
│   │   ├── cart.tsx                  # Cart items, steppers, promo, financial breakdown
│   │   ├── wishlist.tsx              # Saved items
│   │   └── profile.tsx               # User profile, saved addresses, link to Orders
│   ├── product/[id].tsx              # Product details, variants, Add to Cart
│   ├── checkout.tsx                  # Address form, payment selection, Place Order
│   ├── order-confirmation.tsx        # Confirmation receipt (reached via router.replace)
│   └── orders/
│       ├── index.tsx                 # Order History list (reverse chronological)
│       └── [id].tsx                  # Order Detail with immutable item snapshots
├── src/
│   ├── config/
│   │   └── appConfig.ts              # Tax rate, freeDeliveryThreshold, flatDeliveryFee, API base URL
│   ├── types/
│   │   └── index.ts                  # All domain interfaces & API contracts
│   ├── domain/
│   │   ├── pricing.ts                # Integer-cent calculateOrderSummary() & formatCurrency()
│   │   └── validators.ts             # Address, phone, search sanitization, cart stock checks
│   ├── services/
│   │   ├── apiClient.ts              # Fetch wrapper with timeout, AbortSignal, error normalization
│   │   ├── types.ts                  # ICatalogService, IPromoService, IOrderService
│   │   ├── mockCatalogService.ts     # Mock implementation wrapping src/data/mockData.ts
│   │   ├── mockPromoService.ts       # Mock promo validation
│   │   ├── mockOrderService.ts       # Mock order creation with snapshots & stock checks
│   │   ├── httpCatalogService.ts     # REST implementation via apiClient
│   │   ├── httpOrderService.ts       # REST implementation via apiClient
│   │   └── index.ts                  # Service factory (Mock vs Http based on config)
│   ├── store/
│   │   ├── storageAdapter.ts         # Cross-platform AsyncStorage (Native) / localStorage (Web)
│   │   ├── catalogStore.ts           # Catalog, category filter, debounced search, loading/error
│   │   ├── cartStore.ts              # Cart items, promo, quantity caps, totals selector
│   │   ├── orderStore.ts             # Order history, isSubmitting guard, placeOrder()
│   │   ├── wishlistStore.ts          # Existing wishlist store
│   │   └── themeStore.ts             # Existing theme store
│   ├── hooks/
│   │   └── useDebounce.ts            # 250ms-300ms debounce hook for search input
│   ├── components/
│   │   ├── common/                   # Header, EmptyState, ErrorState, SkeletonCard, SafeImage
│   │   ├── home/                     # SearchBar, CategoryChips, ProductCard
│   │   ├── product/                  # VariantSelector, ImageCarousel
│   │   ├── cart/                     # CartItemRow, PromoInput, OrderSummaryCard
│   │   └── orders/                   # OrderCard, OrderSnapshotRow, StatusBadge
│   ├── data/
│   │   └── mockData.ts               # Mock fixtures (imported ONLY by Mock*Service)
│   └── utils/
│       └── formatters.ts             # Re-exports/wrappers for currency & date formatting
└── docs/
    ├── 01_REQUIREMENTS_SPEC.md
    └── 02_ARCHITECTURE_DESIGN.md
```

---

## 6. Non-Functional & Edge-Case Implementation Strategy

1. **Performance (60 FPS & `<16ms` state updates):**
   - Use `FlatList` with `keyExtractor`, `removeClippedSubviews`, and fixed-height/aspect-ratio `ProductCard` containers to prevent layout shift.
   - Subscribe to granular Zustand selectors (`useCartStore(s => s.items.length)`) instead of the entire store object.
   - Debounce search input (`250ms`) via `useDebounce` before triggering `setDebouncedQuery` / catalog filtering.
2. **Accessibility & RTL Readiness:**
   - All interactive controls (`+`/`-` steppers, trash icon, category chips, checkout CTA) enforce `min-h-[44px] min-w-[44px]` touch targets, `accessibilityRole`, and `accessibilityLabel`.
   - Use NativeWind logical spacing (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) for seamless LTR/RTL rendering.
3. **Security & Privacy:**
   - Never persist raw card numbers or CVVs; `PaymentMethodSelection` stores only `type` and masked `label`.
   - Escape regex special characters in search queries and trim all form inputs prior to validation.
4. **Navigation Safety:**
   - Navigating to `/order-confirmation` uses `router.replace("/order-confirmation")` so pressing the hardware/header back button cannot return to a filled Checkout form or re-submit the order.
