# QuickCart — Formal Software Requirements Specification (SRS)

**Document ID:** `01_REQUIREMENTS_SPEC`  
**Project:** QuickCart (Quick Commerce / E-Commerce Mobile App)  
**Target Stack:** React Native (Expo), TailwindCSS / NativeWind, Zustand, Clean Architecture (Services / Mock Data / API Client)  

---

## 1. Project Overview & Scope

### 1.1 Vision
**QuickCart** is a fast, responsive quick-commerce mobile application enabling users to browse products, search and filter by category, manage a real-time shopping cart with automatic financial calculations, and complete checkout with persistent order history.

### 1.2 Target Personas
1. **The Daily Shopper:** Needs fast, frictionless browsing, instant search/filtering, and smooth screen transitions without UI lag.
2. **The Budget-Conscious Cart Manager:** Actively adjusts item quantities, tracks live subtotals, taxes, delivery fees, and discounts, and expects immediate state synchronization across all screens.

### 1.3 Technical Constraints & Architecture
- **Frontend Framework:** React Native with Expo (Expo Router / React Navigation).
- **Styling:** TailwindCSS via NativeWind.
- **State Management:** Zustand (single source of truth for cart, catalog filters, and order history; instant reactive updates across all mounted screens).
- **Architecture:** Clean Architecture separating UI components (`presentation`), state/business logic (`store` / `domain`), and data access (`services` / `apiClient` / `mockData`).

---

## 2. Functional Requirements & User Stories

### Epic 1: Product Catalog & Search

#### US-1.1: Browse Product Catalog
**As a** Daily Shopper,  
**I want to** view a list of available products with their images, titles, prices, and categories,  
**So that** I can quickly discover items to purchase.

**Acceptance Criteria:**
- **AC-1.1.1 (Initial Load):**
  - **Given** the user opens the Home / Catalog screen,
  - **When** the product service returns a valid list of products,
  - **Then** each product card displays its thumbnail image, name, formatted price, category badge, and an "Add to Cart" action.
- **AC-1.1.2 (Loading State):**
  - **Given** the product catalog is being fetched from the service/API client,
  - **When** the request is in-flight,
  - **Then** skeleton placeholders or a loading indicator are displayed without blocking navigation.
- **AC-1.1.3 (Error State & Retry):**
  - **Given** the product service fails or times out,
  - **When** the catalog screen finishes attempting to load,
  - **Then** an error message is shown with a "Retry" button that re-invokes the fetch service.

#### US-1.2: Filter Products by Category
**As a** Daily Shopper,  
**I want to** filter the product catalog by selecting a category,  
**So that** I can narrow down products to what I need right now.

**Acceptance Criteria:**
- **AC-1.2.1 (Category Selection):**
  - **Given** the catalog displays a horizontal list of categories including an `"All"` option,
  - **When** the user taps a specific category (e.g., `"Groceries"`, `"Electronics"`),
  - **Then** the product list updates immediately to show only products belonging to that category, and the selected category chip is visually highlighted.
- **AC-1.2.2 (Reset Filter):**
  - **Given** a specific category filter is active,
  - **When** the user taps `"All"` (or taps the active category again, if toggleable),
  - **Then** all products from the catalog are displayed again.

#### US-1.3: Search Products by Keyword
**As a** Daily Shopper,  
**I want to** search for products by name or keyword,  
**So that** I can locate a specific item without scrolling through the entire catalog.

**Acceptance Criteria:**
- **AC-1.3.1 (Live Search):**
  - **Given** the user is on the Catalog screen,
  - **When** the user types a query into the search bar,
  - **Then** the displayed products are filtered case-insensitively to match the product name (and optionally description/category) after debouncing.
- **AC-1.3.2 (Combined Search & Category Filter):**
  - **Given** a category filter is currently active,
  - **When** the user enters a search query,
  - **Then** only products matching **both** the active category AND the search query are displayed.
- **AC-1.3.3 (Empty Search Results):**
  - **Given** no products match the current search query and category filter,
  - **When** filtering completes,
  - **Then** an empty-state view is rendered with a clear message (e.g., "No products found") and a button to clear search/filters.

---

### Epic 2: Shopping Cart & State Management

#### US-2.1: Add Product to Cart
**As a** Shopper,  
**I want to** add a product to my shopping cart from the catalog or product details,  
**So that** I can collect items for purchase.

**Acceptance Criteria:**
- **AC-2.1.1 (New Item Added):**
  - **Given** a product is not yet in the cart,
  - **When** the user taps "Add to Cart",
  - **Then** the product is added to the Zustand cart store with quantity `1`, and the cart badge count updates immediately across all screens.
- **AC-2.1.2 (Existing Item Incremented):**
  - **Given** a product is already in the cart with quantity `N`,
  - **When** the user taps "Add to Cart" for the same product,
  - **Then** the existing cart line item's quantity increments to `N + 1` (respecting stock/max-quantity limits) rather than creating a duplicate row.

#### US-2.2: Adjust Item Quantity & Remove Items
**As a** Cart Manager,  
**I want to** increment, decrement, or remove items in my shopping cart,  
**So that** I can control exact quantities before paying.

**Acceptance Criteria:**
- **AC-2.2.1 (Increment Quantity):**
  - **Given** an item is in the cart with quantity `N` (where `N < maxQuantity`),
  - **When** the user taps the `+` button on that cart item,
  - **Then** the quantity updates to `N + 1` and all cart totals recalculate immediately.
- **AC-2.2.2 (Decrement Quantity > 1):**
  - **Given** an item is in the cart with quantity `N > 1`,
  - **When** the user taps the `-` button,
  - **Then** the quantity updates to `N - 1` and all cart totals recalculate immediately.
- **AC-2.2.3 (Decrement Quantity at 1 / Remove Item):**
  - **Given** an item is in the cart with quantity `1`,
  - **When** the user taps the `-` button or taps the "Remove / Trash" icon,
  - **Then** the item is removed from the cart, totals recalculate immediately, and if it was the last item, the Empty Cart state is shown.

#### US-2.3: Automatic Cart Totals Calculation
**As a** Cart Manager,  
**I want to** see an automatic, real-time breakdown of subtotal, taxes, discounts, delivery fees, and grand total,  
**So that** I know the exact amount I will pay at checkout.

**Acceptance Criteria:**
- **AC-2.3.1 (Financial Breakdown):**
  - **Given** the cart contains one or more items,
  - **When** any item is added, removed, or has its quantity changed,
  - **Then** the Cart screen and Checkout summary immediately display:
    - **Subtotal:** Sum of `(item.price * item.quantity)` for all items.
    - **Discount:** Applied promotional/discount amount (if any, `>= 0`).
    - **Tax:** Calculated tax based on configured tax rate applied to taxable amount.
    - **Delivery Fee:** Flat fee or `$0.00` when free-delivery threshold is met.
    - **Grand Total:** `Subtotal - Discount + Tax + Delivery Fee`.
- **AC-2.3.2 (Cross-Screen Synchronization):**
  - **Given** the user modifies the cart on any screen,
  - **When** the user navigates to another tab/screen (e.g., Catalog badge, Cart tab, Checkout),
  - **Then** the updated item count and totals are reflected instantaneously with zero stale state.

---

### Epic 3: Checkout & Order Confirmation

#### US-3.1: Enter Delivery Address & Payment Method
**As a** Shopper,  
**I want to** enter my delivery address and choose a payment method on the Checkout screen,  
**So that** my order can be delivered and paid for.

**Acceptance Criteria:**
- **AC-3.1.1 (Checkout Guard):**
  - **Given** the shopping cart is empty,
  - **When** the user attempts to proceed to Checkout,
  - **Then** the "Proceed to Checkout" button is disabled (or redirects back to Cart/Catalog with a notice).
- **AC-3.1.2 (Address & Payment Form Validation):**
  - **Given** the user is on the Checkout screen,
  - **When** the user taps "Place Order" with missing or invalid required fields (e.g., empty street address, missing city, invalid phone number, or unselected payment method),
  - **Then** inline validation errors are displayed next to the offending fields and order submission is blocked.
- **AC-3.1.3 (Payment Method Selection):**
  - **Given** the Checkout screen displays supported payment options (e.g., Cash on Delivery, Credit/Debit Card, Apple Pay / Wallet),
  - **When** the user selects a payment method,
  - **Then** that method is marked active and included in the order payload.

#### US-3.2: Order Placement & Confirmation
**As a** Shopper,  
**I want to** submit my order and see an Order Confirmation screen,  
**So that** I have proof of my purchase and know it is being processed.

**Acceptance Criteria:**
- **AC-3.2.1 (Successful Submission):**
  - **Given** the cart is non-empty and all checkout fields are valid,
  - **When** the user taps "Place Order",
  - **Then** a loading state prevents duplicate submissions, the order service creates a confirmed order with a unique `orderId`, timestamp, item snapshot, and financial summary, the cart is cleared, and the user is navigated to the Order Confirmation screen.
- **AC-3.2.2 (Confirmation Display):**
  - **Given** the order is confirmed,
  - **When** the Order Confirmation screen renders,
  - **Then** it displays the `orderId`, estimated delivery/status, delivery address summary, payment method, and total paid, along with actions to "View Order History" or "Continue Shopping".

#### US-3.3: View Order History
**As a** Returning Shopper,  
**I want to** view my previously placed orders in an Order History screen,  
**So that** I can track past purchases and their totals.

**Acceptance Criteria:**
- **AC-3.3.1 (Order Persistence & List):**
  - **Given** one or more orders have been completed,
  - **When** the user navigates to the Order History screen (even after app restart if local persistence is enabled),
  - **Then** past orders are listed in reverse chronological order (newest first), showing `orderId`, date/time, item count, status, and grand total.
- **AC-3.3.2 (Order Detail Inspection):**
  - **Given** the user taps a past order in Order History,
  - **When** the order detail view/modal opens,
  - **Then** it displays the exact line items (snapshot of name, unit price at purchase time, quantity), delivery address, payment method, and cost breakdown.
- **AC-3.3.3 (Empty Order History):**
  - **Given** the user has not placed any orders yet,
  - **When** the user opens Order History,
  - **Then** an empty state is shown with a call-to-action to browse the catalog.

---

## 3. Non-Functional Requirements (NFRs)

### 3.1 Performance
- **UI Responsiveness:** Screen transitions and list scrolling (`FlatList` / `FlashList`) must maintain 60 FPS on mid-range mobile devices.
- **State Propagation:** Zustand store mutations (add/remove/quantity) must reflect in the UI within `< 16ms` (single frame).
- **Search Debouncing:** Text search input must be debounced (e.g., `250ms–300ms`) to avoid unnecessary re-renders during fast typing.
- **Image Optimization:** Product images must use caching, fixed aspect ratios/dimensions to prevent layout shift, and graceful fallback placeholders.

### 3.2 Accessibility (a11y)
- **Screen Readers:** All interactive controls (buttons, category chips, `+`/`-` steppers, remove icons, inputs) must have descriptive `accessibilityLabel` and `accessibilityRole` attributes.
- **Touch Targets:** Interactive elements must meet a minimum tap target size of `44x44 pt`.
- **Contrast & Typography:** Text and interactive controls must meet WCAG 2.1 AA contrast ratios (`>= 4.5:1` for normal text).
- **Localization / RTL Readiness:** Given Arabic content in the PRD, layouts should use logical properties (`start`/`end` or NativeWind RTL-compatible utilities) so Arabic/RTL and English/LTR render cleanly.

### 3.3 Security & Data Integrity
- **Clean Architecture Boundaries:** UI components must never directly import mock data or raw `fetch` calls; all data flows through `Services` / `API Client` interfaces.
- **Sensitive Data Handling:** Do not log or persist raw credit card numbers/CVVs in plain text `AsyncStorage`. Store only masked/tokenized payment method labels (e.g., `"Card •••• 4242"` or `"Cash on Delivery"`) in order history.
- **Input Sanitization:** Trim and validate all user inputs (search queries, address fields, promo codes) before processing.

### 3.4 Reliability & Persistence
- **Cart & Order Persistence:** Cart contents and Order History should persist across app restarts (e.g., via Zustand `persist` middleware backed by `AsyncStorage`).
- **Offline / Error Resilience:** Broken image URLs must fall back to a local placeholder asset without crashing the list.

---

## 4. Edge Cases, Validation Rules & Business Logic Constraints

### 4.1 Pricing, Tax & Rounding Rules
- **Currency Precision:** All monetary calculations must avoid floating-point drift (e.g., round to 2 decimal places using integer cents or `Math.round(val * 100) / 100` at each line/summary step).
- **Tax Calculation:** Configurable tax rate (e.g., `14%` or `15%` VAT depending on locale config), computed on `(Subtotal - Discount)`.
- **Delivery Fee Logic:**
  - If `Subtotal === 0` (empty cart), `Delivery Fee = 0` and `Tax = 0` and `Grand Total = 0`.
  - If `Subtotal >= FREE_DELIVERY_THRESHOLD` (if configured), `Delivery Fee = 0`; otherwise apply standard flat delivery fee.
- **Discount Constraints:** A discount/promo deduction must never reduce `(Subtotal - Discount)` below `0.00`.

### 4.2 Cart & Quantity Constraints
- **Minimum Quantity:** `1` per line item. Decrementing from `1` removes the item from the cart.
- **Maximum Quantity:** Cap per item (e.g., `item.stock` or a system max like `99`) to prevent integer overflow or unrealistic orders; disable `+` and show feedback when the limit is reached.
- **Price Snapshot:** Order History must store a **snapshot** of product price and name at the time of purchase so future catalog price changes do not alter historical order totals.

### 4.3 Search & Filter Edge Cases
- **Whitespace & Case:** Leading/trailing whitespace in search queries must be trimmed; matching must be case-insensitive.
- **Special Characters:** Regex-unsafe characters (e.g., `(`, `[`, `*`, `+`) in the search bar must be treated as literal strings, never throwing a `SyntaxError`.
- **Rapid Category Switching:** Switching categories rapidly must not display stale results from an earlier async call.

### 4.4 Checkout & Order Submission Edge Cases
- **Required Address Fields:** Full Name (min 2 chars), Street Address (min 5 chars), City (non-empty), and Phone Number (valid numeric/phone format, e.g., 8–15 digits).
- **Double-Submit Prevention:** Once "Place Order" is tapped, the submit button must enter a `isSubmitting` disabled state until the request resolves or rejects.
- **Cart Mutation During Checkout:** If the cart becomes empty or an item is out of stock before submission completes, abort checkout and notify the user.
- **Back Navigation After Confirmation:** From the Order Confirmation screen, pressing the hardware/header back button should **not** return the user to a filled Checkout form or allow re-submitting the same order; it should navigate to Home/Catalog or Order History.
