# Product Requirements Document (PRD)

## 1. Project Overview & Objective
- **Project Name:** QuickCart
- **Vision:** تطبيق تسوق إلكتروني سريع وسلس (Quick Commerce / E-commerce App) يتيح للمستخدمين استعراض المنتجات، إضافتها إلى السلة، وإتمام عملية الشراء بسهولة.

## 2. Target Audience & Personas
- المتسوق اليومي الذي يبحث عن تصفح سلس وسريع للمنتجات.
- المستخدم الذي يحتاج لإدارة عربة التسوق وتتبع إجمالي الحساب والخصومات.

## 3. Core Features & Scope
### Feature 1: Product Catalog & Search
- عرض قائمة المنتجات مع الصور، والأسعار، والتصنيفات (Categories).
- إمكانية البحث والفلترة حسب التصنيف.

### Feature 2: Shopping Cart & State Management
- إضافة المنتج للسلة، زيادة ونقصان الكمية، وحذف المنتج.
- حساب إجمالي السعر، الضرائب، ورسوم التوصيل تلقائياً.

### Feature 3: Checkout & Order Confirmation
- شاشة إتمام الطلب مع إدخال عنوان التوصيل وطريقة الدفع.
- صفحة تأكيد الطلب وحفظ الطلبات السابقة في سجل الطلبات.

## 4. Technical Constraints & Preferences
- **Frontend:** React Native (Expo) + TailwindCSS / NativeWind.
- **State Management:** Zustand.
- **Backend/API:** Clean Architecture (Services / Mock Data / API Client).

## 5. Success Metrics
- سهولة الانتقال بين الشاشات دون تأخير.
- تحديث سلة التسوق فورياً في كل أجزاء التطبيق.
