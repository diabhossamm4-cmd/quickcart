# 🛍️ QuickCart - Modern E-Commerce Mobile App

![React Native](https://img.shields.io/badge/React_Native-0.76-blue?logo=react)
![Expo](https://img.shields.io/badge/Expo-SDK_52-black?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript)
![Tailwind](https://img.shields.io/badge/NativeWind-Tailwind_CSS-38BDF8?logo=tailwindcss)
![State](https://img.shields.io/badge/State-Zustand-orange)
![License](https://img.shields.io/badge/License-MIT-green)

A cross-platform e-commerce mobile and web application built with **React Native**, **Expo Router**, **TypeScript**, **Zustand**, and **NativeWind (Tailwind CSS)**.

Designed with a clean layered architecture (`app/` routes, `src/domain/` business rules, `src/services/` mock & HTTP API clients, and `src/store/` persistent state), featuring real-time catalog filtering, cart & wishlist syncing, promo code validation, and an end-to-end checkout & order history flow.

---

## ✨ Features

- **📱 File-Based Navigation:** Powered by Expo Router v4 with bottom tabs (`Home`, `Explore`, `Wishlist`, `Cart`, `Profile`) and stack/modal routes (`product/[id]`, `checkout`, `order-confirmation`, `orders`).
- **🔍 Catalog & Instant Search:** Real-time debounced search, category pills, and sorting.
- **🛒 Dynamic Cart & State Management:** Powered by **Zustand** with persistent storage (`storageAdapter`), quantity controls, and live badge counters.
- **🏷️ Promo Code Engine:** Validates promo codes (e.g., `WELCOME10`, `SAVE20`) with spend thresholds, tax calculation, and free-delivery rules in `src/domain/pricing.ts`.
- **❤️ Wishlist & Saved Items:** One-tap save/remove synced across product cards and detail views.
- **💳 Multi-Step Checkout & Order History:** Shipping address & payment method selection, order confirmation screen, and order history/detail tracking (`/orders`, `/orders/[id]`).
- **🌗 Light & Dark Theme Support:** Managed via `themeStore` and NativeWind color scheme syncing.
- **🔌 Mock & Live HTTP Service Layer:** Toggle seamlessly between offline mock services and REST API clients via environment variables.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Expo SDK 52](https://expo.dev/) |
| **Core** | [React Native 0.76](https://reactnative.dev/) & React 18 |
| **Language** | [TypeScript 5.3](https://www.typescriptlang.org/) |
| **Routing** | [Expo Router v4](https://docs.expo.dev/router/introduction/) |
| **Styling** | [NativeWind v4](https://www.nativewind.dev/) & Tailwind CSS |
| **State Management** | [Zustand v5](https://github.com/pmndrs/zustand) |
| **Icons** | [@expo/vector-icons](https://icons.expo.fyi/) |

---

## 📸 Screenshots

### Storefront & Discovery

| Home | Explore & Search | Product Details |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="220" alt="Home Screen" /> | <img src="docs/screenshots/explore.png" width="220" alt="Explore Screen" /> | <img src="docs/screenshots/product-detail.png" width="220" alt="Product Detail Screen" /> |

### Cart & Checkout Flow

| Shopping Cart | Checkout | Order Confirmation |
| :---: | :---: | :---: |
| <img src="docs/screenshots/cart.png" width="220" alt="Cart Screen" /> | <img src="docs/screenshots/checkout.png" width="220" alt="Checkout Screen" /> | <img src="docs/screenshots/order-confirmation.png" width="220" alt="Order Confirmation Screen" /> |

### Wishlist, Profile & Orders

| Wishlist | Profile | My Orders |
| :---: | :---: | :---: |
| <img src="docs/screenshots/wishlist.png" width="220" alt="Wishlist Screen" /> | <img src="docs/screenshots/profile.png" width="220" alt="Profile Screen" /> | <img src="docs/screenshots/orders.png" width="220" alt="Orders Screen" /> |

---

## 📂 Project Structure

```text
quickcart/
├── app/                            # Expo Router file-based screens
│   ├── (tabs)/                     # Bottom tab navigator
│   │   ├── _layout.tsx             # Tab bar configuration & badges
│   │   ├── index.tsx               # Home screen
│   │   ├── explore.tsx             # Search & category catalog
│   │   ├── wishlist.tsx            # Saved products
│   │   ├── cart.tsx                # Cart items & summary
│   │   └── profile.tsx             # User profile, theme & settings
│   ├── orders/
│   │   ├── index.tsx               # Order history list
│   │   └── [id].tsx                # Order details
│   ├── product/
│   │   └── [id].tsx                # Product details & gallery
│   ├── checkout.tsx                # Checkout & payment modal
│   ├── order-confirmation.tsx      # Order success screen
│   └── _layout.tsx                 # Root stack & theme provider
├── docs/
│   └── screenshots/                # App UI screenshots
├── src/
│   ├── components/                 # Reusable UI components (cart, common, home, orders, product)
│   ├── config/
│   │   └── appConfig.ts            # App & API environment configuration
│   ├── data/
│   │   └── mockData.ts             # Sample catalog & categories
│   ├── domain/                     # Pricing, promo & validation logic (+ tests)
│   ├── hooks/                      # Custom hooks (useDebounce)
│   ├── services/                   # Mock & HTTP REST service implementations
│   ├── store/                      # Zustand stores (cart, catalog, order, theme, wishlist)
│   ├── types/                      # Shared TypeScript interfaces
│   └── utils/                      # Formatting helpers
├── app.json                        # Expo app configuration
├── package.json                    # Dependencies & npm scripts
└── tailwind.config.js              # Tailwind / NativeWind configuration
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js `18+` (or `20+`)
- `npm`
- [Expo Go](https://expo.dev/go) on iOS/Android, Xcode / Android Studio, or a modern web browser

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment Configuration (`.env`):**
   Create a `.env` file in the project root if you want to override the default offline mock mode:
   ```env
   EXPO_PUBLIC_USE_MOCK_API=true
   EXPO_PUBLIC_API_URL=
   ```
   - `EXPO_PUBLIC_USE_MOCK_API`: Set to `"false"` to use the live HTTP services instead of local mock services.
   - `EXPO_PUBLIC_API_URL`: Base URL for your backend REST API (used when mock mode is disabled).

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm start` | Start the Expo development server |
| `npm run android` | Start and open on Android Emulator / device |
| `npm run ios` | Start and open on iOS Simulator / device |
| `npm run web` | Start and open in the web browser |

---

## 🧪 Promo Codes (Demo)

| Code | Discount | Conditions |
|---|---|---|
| `WELCOME10` | **10% OFF** | No minimum spend |
| `SAVE20` | **20% OFF** | Minimum spend: $100 |

---

## 📄 License

This project is licensed under the MIT License.
