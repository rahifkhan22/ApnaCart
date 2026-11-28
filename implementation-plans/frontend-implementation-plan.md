# ShopVerse — Frontend Implementation Plan

> [!IMPORTANT]
> **Follow `skills.md`, `frontendskills.md`, and `implementation-plans/backend-implementation-plan.md` strictly.**
> Keep the React code beginner-friendly, sequential, and free of unnecessary abstractions.
> **Zero-cost policy:** Use only free open-source tools and free hosting tiers (₹0 additional cost).

---

## 1. Frontend Project Initialization

Initialize inside the existing `frontend/` folder using the approved stack only:

- **Framework & Build Tool:** React + Vite (`npm create vite@latest . -- --template react`)
- **Styling:** Tailwind CSS (`tailwindcss` + `@tailwindcss/vite` or standard PostCSS Tailwind setup — no extra UI component libraries)
- **Routing:** `react-router-dom`
- **HTTP Client:** `axios`

Do **not** install Redux, Zustand, React Query/SWR, Formik, React Hook Form, icon packs, or animation libraries.

**Environment & Deployment Files:**
- `frontend/.env.development`: `VITE_API_URL=http://localhost:5000/api`
- `frontend/.env.production`: `VITE_API_URL=` (empty — uses relative `/api` via Vercel rewrite)
- `frontend/vercel.json`: `/api/:path*` rewrite to the backend Vercel URL before the `/(.*)` → `/index.html` SPA fallback.

---

## 2. Folder Structure

```text
frontend/
│
├── src/
│   ├── api/
│   │   ├── axiosInstance.js       ← shared Axios client (baseURL + withCredentials: true)
│   │   ├── auth.api.js            ← register, login, logout, getMe
│   │   ├── product.api.js         ← getProducts, getProductById, create/update/delete
│   │   ├── cart.api.js            ← getCart, addToCart, updateCartItem, removeCartItem, clearCart
│   │   └── order.api.js           ← placeOrder, getMyOrders, getAllOrders, updateOrderStatus
│   │
│   ├── components/
│   │   ├── Navbar.jsx             ← responsive black header, nav links, cart badge, auth links
│   │   ├── Footer.jsx             ← simple responsive footer
│   │   ├── ProductCard.jsx        ← catalogue product card (image, name, artist, price, link)
│   │   └── ProtectedRoute.jsx     ← guards authenticated and admin-only routes
│   │
│   ├── context/
│   │   ├── AuthContext.jsx        ← user session, loading, login, register, logout, refreshUser
│   │   └── CartContext.jsx        ← cart items, totalAmount, loading, add/update/remove/clear
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── Orders.jsx
│   │   ├── Profile.jsx
│   │   └── admin/
│   │       ├── AdminDashboard.jsx
│   │       └── ManageProducts.jsx
│   │
│   ├── App.jsx                    ← Router + AuthProvider + CartProvider + route definitions
│   ├── main.jsx
│   └── index.css                  ← Tailwind entry
│
├── index.html
├── package.json
├── .env.development
├── .env.production
└── vercel.json
```

Only create files when their stage is reached. No unused files, empty placeholders, or extra utility/hook folders.

---

## 3. Required Routes & Page List

| Path | Page | Access |
|---|---|---|
| `/` | `Home.jsx` | Public |
| `/products/:id` | `ProductDetails.jsx` | Public |
| `/login` | `Login.jsx` | Public |
| `/register` | `Register.jsx` | Public |
| `/cart` | `Cart.jsx` | Authenticated |
| `/checkout` | `Checkout.jsx` | Authenticated |
| `/orders` | `Orders.jsx` | Authenticated |
| `/profile` | `Profile.jsx` | Authenticated |
| `/admin` | `admin/AdminDashboard.jsx` | Admin only |
| `/admin/products` | `admin/ManageProducts.jsx` | Admin only |

---

## 4. Shared Components & Responsibilities

| Component | Responsibility |
|---|---|
| `Navbar.jsx` | Black navigation bar with ShopVerse brand link, catalogue/orders/profile/admin links (based on auth & role), a normal cart link initially in Stage 1 (dynamic cart item-count badge derived from `CartContext` is connected in Stage 5), and responsive mobile menu toggle. |
| `Footer.jsx` | Minimal responsive footer with store branding and basic navigation links. |
| `ProductCard.jsx` | Displays product image, name, artist, category, price, and link to `/products/:id`. Receives `product` via props. |
| `ProtectedRoute.jsx` | Reads `user` and `isLoading` from `AuthContext`. Shows loading state while checking session; redirects unauthenticated users to `/login`; redirects non-admin users to `/` when `adminOnly` is true. |

---

## 5. Axios API Layer (`src/api/`)

**`axiosInstance.js`:**
- `baseURL`: `import.meta.env.VITE_API_URL || "/api"`
- `withCredentials: true` (required for HTTP-only JWT cookie; never read or store tokens in JS/localStorage).

**API Modules (plain functions returning `response.data`):**
- `auth.api.js`: `registerUser`, `loginUser`, `logoutUser`, `getMe`
- `product.api.js`: `getProducts`, `getProductById`, `createProduct`, `updateProduct`, `deleteProduct`
- `cart.api.js`: `getCart`, `addToCart`, `updateCartItem`, `removeCartItem`, `clearCart`
- `order.api.js`: `placeOrder`, `getMyOrders`, `getAllOrders`, `updateOrderStatus`

---

## 6. Context Responsibilities (`src/context/`)

### `AuthContext.jsx`
- **State:** `user`, `isLoading` (starts `true` until initial `getMe()` finishes).
- **Actions:** `register`, `login`, `logout`, `refreshUser`.
- Runs `refreshUser()` once on mount (`useEffect`) so refreshes preserve session state without flashing logged-out UI.

### `CartContext.jsx`
- **State:** `cart` (`{ items: [], totalAmount: 0 }`), `isLoading`.
- **Actions:** `loadCart`, `addItem`, `updateItemQuantity`, `removeItem`, `clearCartState`.
- Synchronizes with `AuthContext`: loads cart from `GET /api/cart` when `user` is authenticated; resets to empty when logged out.
- Derived values (like total item count for the `Navbar` badge) are calculated during render — not stored in separate state.

---

## 7. Exact Page-to-Backend-Endpoint Mapping

| Page | Backend Endpoints | Notes |
|---|---|---|
| `Home.jsx` | `GET /api/products` | Passes `search`, `category`, `artist`, `sort`, `page`, `limit` |
| `ProductDetails.jsx` | `GET /api/products/:id`, `POST /api/cart/add` | Requires `productId`, `size`, `color`, `quantity` |
| `Register.jsx` | `POST /api/users/register` | Redirects on `201`; displays `400`/`409` errors |
| `Login.jsx` | `POST /api/users/login` | Redirects on `200`; displays `400`/`401` errors |
| `Profile.jsx` | `GET /api/users/me`, `POST /api/users/logout` | Displays user info; logout clears session & cart |
| `Cart.jsx` | `GET /api/cart`, `PATCH /api/cart/items/:itemId`, `DELETE /api/cart/items/:itemId` | Uses cart item subdocument `_id` (`itemId`), never `productId` alone |
| `Checkout.jsx` | `POST /api/orders` | No body required (backend reads server-side cart); clears cart context on `201` |
| `Orders.jsx` | `GET /api/orders` | Displays order items (`size`, `color`, `price`, `quantity`), total, and `Processing`/`Shipped` status |
| `admin/AdminDashboard.jsx` | `GET /api/admin/orders`, `PATCH /api/admin/orders/:orderId/status` | Lists all orders; allows one-way `Processing` → `Shipped` update |
| `admin/ManageProducts.jsx` | `GET /api/products`, `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id` | Admin product CRUD including `artist`, `sizes`, `colors`, shared `stock` |

---

## 8. Mandatory Responsive Design Requirements

Every page and shared component must support all four viewport categories using a **mobile-first** Tailwind approach (`sm:`, `md:`, `lg:`, `xl:`):

- **Mobile:** `320px–767px`
- **Tablet:** `768px–1023px`
- **Laptop:** `1024px–1439px`
- **Desktop/PC:** `1440px+`

**Rules:**
1. Adapt navigation (collapsible mobile menu → horizontal desktop bar), product grids (`1` col mobile → `2` col tablet → `3–4` col laptop/desktop), forms, images, spacing, typography, and buttons per screen size.
2. Admin tables (`AdminDashboard.jsx`, `ManageProducts.jsx`) must remain usable on mobile/tablet via stacked card views or clean horizontal scroll containers without clipping actions.
3. No horizontal page overflow, overlapping elements, clipped content, or tiny touch targets (`min 44px` tap height for mobile buttons/controls).
4. Do not hide core functionality on mobile just to simplify the layout.
5. **Representative test widths for every page:** `375px`, `768px`, `1024px`, `1280px`, `1440px`.

---

## 9. Stitch Design Approval Workflow (One Page at a Time)

Each page follows this strict loop before moving to the next:

1. **Design in Stitch:** Generate both **mobile** and **desktop** Stitch screens for the current page, matching `skills.md` §12 (black header, clean light background, coral action buttons) and the exact backend data fields.
2. **Design Review:** User reviews and approves both mobile and desktop designs (noting any tablet/laptop adjustments).
3. **Implement:** Build only that page (and any directly required shared component/API function).
4. **Verify:** Run `npm run lint` and `npm run build`, test API integration/states (loading, empty, error, success), and verify responsive layout at `375px`, `768px`, `1024px`, `1280px`, and `1440px`.
5. **Approve & Advance:** Stop and wait for user approval before designing or coding the next page.

> [!NOTE]
> Since no legacy HTML/CSS/JS screenshots are present in the workspace, Stitch designs will be guided by `skills.md` §12 visual rules unless screenshots are provided before design starts.

---

## 10. Page Implementation Order & Stage Testing Checkpoints

| Stage | Scope | Key Testing Checkpoints |
|---|---|---|
| **Stage 1** | Vite + React + Tailwind init, `axiosInstance.js`, `auth.api.js` (`getMe()`), `AuthContext.jsx`, `Navbar.jsx` (normal cart link, no `CartContext` dependency), `Footer.jsx`, basic public `App.jsx` shell | `npm run build` & `npm run lint` pass; `Navbar` & `Footer` responsive at `375px–1440px`; basic public routing renders cleanly; `AuthContext` calls `getMe()` from `auth.api.js`. |
| **Stage 2** | `ProtectedRoute.jsx`, extend existing `auth.api.js` (`registerUser`, `loginUser`, `logoutUser`), `Register.jsx`, & `Login.jsx` | Form validation, disabled submit while loading, API error display (`400`, `401`, `409`), cookie auth flow, `ProtectedRoute` redirects unauthenticated/non-admin users properly, responsive form layout at `375px–1440px`. |
| **Stage 3** | `Home.jsx` & `ProductCard.jsx` | `GET /api/products` integration, search input, category & artist filters, sort dropdown, pagination controls, loading/empty/error states, responsive grid (`375px–1440px`). |
| **Stage 4** | `ProductDetails.jsx` & create `cart.api.js` (`addToCart()`) | `GET /api/products/:id`, size & color selection validation, shared stock display, `cart.api.js` (`POST /api/cart/add`) succeeds, responsive 1-col → 2-col layout (`375px–1440px`). |
| **Stage 5** | Extend existing `cart.api.js` (`getCart`, `updateCartItem`, `removeCartItem`, `clearCart`), `CartContext.jsx`, `Cart.jsx`, & `Navbar.jsx` badge update | Reuses existing `cart.api.js`, creates `CartContext.jsx`, connects `Navbar` dynamic cart-count badge, loads persisted cart, distinguishes variants, updates quantity (`PATCH /api/cart/items/:itemId`), removes item (`DELETE /api/cart/items/:itemId`), handles shared stock errors, empty-cart state only after loading finishes. |
| **Stage 6** | `Checkout.jsx` & `Orders.jsx` | `POST /api/orders` simulated checkout (no payment gateway), clears `CartContext`, `GET /api/orders` displays order snapshots (`size`, `color`) & `Processing`/`Shipped` badge across viewports. |
| **Stage 7** | `Profile.jsx` | `GET /api/users/me` displays user info; `POST /api/users/logout` clears session & cart and redirects cleanly. |
| **Stage 8** | `admin/ManageProducts.jsx` | Admin-only access, create/edit (`PATCH`)/delete product with `artist`, `sizes`, `colors`, shared `stock`; responsive mobile cards/table at `375px–1440px`. |
| **Stage 9** | `admin/AdminDashboard.jsx` | `GET /api/admin/orders`, `PATCH /api/admin/orders/:orderId/status` (`Processing` → `Shipped` only), responsive order list/table at `375px–1440px`. |
| **Stage 10** | Final Frontend Verification & Deployment Config (`frontend/vercel.json`) | Create and verify `frontend/vercel.json` (`/api/:path*` rewrite before SPA fallback), full customer + admin end-to-end flow check, final `npm run lint` & `npm run build`, zero unused code/files. |
