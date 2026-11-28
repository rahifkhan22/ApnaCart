# ShopVerse — Backend Implementation Plan (Revised)

> [!IMPORTANT]
> **Do not begin implementation until this plan is reviewed and approved.**
> This plan follows `skills.md` conventions exactly: sequential controller logic, explicit route-to-controller mappings, no advanced abstractions.

---

## Revision Log

| Correction | Summary |
|---|---|
| C1  | Product model: added `artist`, `sizes`, `colors` throughout model, endpoints, seed |
| C2  | Cart: variant-aware items (size + color), merge by productId+size+color, item identified by subdoc `_id`, new REST paths |
| C3  | Orders: size + color in snapshots, statuses narrowed to `Processing` / `Shipped`, added `PATCH /api/admin/orders/:orderId/status` |
| C4  | Checkout: MongoDB session + `withTransaction()` wraps stock validation → order create → stock decrement → cart clear |
| C5  | Seed: apparel products, upsert-safe re-run, admin credentials from env vars |
| C6  | Product update changed from `PUT` to `PATCH` |
| C7  | Catalogue: added `artist` and `sort` query params, regex input escaped |
| C8  | Product delete: removes product from active carts before deleting; order snapshots unaffected |
| C9  | Added `admin.routes.js` mounted at `/api/admin` for order admin operations |
| C10 | Vercel: same-origin `/api` calls, `SameSite=Lax`, frontend `vercel.json` API rewrite |
| C11 | Inventory aggregation: shared stock validated against total quantity per productId across all cart variants |
| C12 | MongoDB transaction compatibility: local single-node replica set setup documented |
| C13 | Vercel DB connection lifecycle: explicit cold-start + warm-reuse pattern documented in `db.js` |
| C14 | Axios base URL: dev `http://localhost:5000/api`, production `""` with same-origin `/api`, `withCredentials: true` |
| C15 | TC mapping corrected to actual internship documentation descriptions |
| C16 | Additional validation: pagination, field whitelist, input normalization, JWT_SECRET startup check, error classification |
| C17 | Vercel DB lifecycle: cached connection promise in `db.js` + `await connectDB()` inside Vercel request handler |
| C18 | Windows-compatible local MongoDB replica set commands + MongoDB Atlas local dev option |
| C19 | Registration whitespace-only validation after trimming/normalizing |
| C20 | Explicit `mongoose.Types.ObjectId.isValid()` checks on product, cart, and order IDs to prevent 500 CastErrors |

---

## 1. Workspace Confirmation

The workspace currently contains only `skills.md` at the root. No `backend/` or `frontend/` folders exist yet.

**Action required:** Initialize both during the backend setup step.

---

## 2. Backend Folder Structure

```text
backend/
│
├── src/
│   ├── controllers/
│   │   ├── auth.controller.js       ← register, login, logout, getMe
│   │   ├── product.controller.js    ← CRUD + catalogue
│   │   ├── cart.controller.js       ← add, get, update qty, remove, clear
│   │   └── order.controller.js      ← place order, get own orders, admin all orders, update status
│   │
│   ├── db/
│   │   └── db.js                    ← Mongoose connect()
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js        ← verifies JWT cookie → req.user
│   │   └── admin.middleware.js       ← checks req.user.role === "admin"
│   │
│   ├── models/
│   │   ├── user.model.js
│   │   ├── product.model.js
│   │   ├── cart.model.js
│   │   └── order.model.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js           ← /api/users/*
│   │   ├── product.routes.js        ← /api/products/*
│   │   ├── cart.routes.js           ← /api/cart/*
│   │   ├── order.routes.js          ← /api/orders/*
│   │   └── admin.routes.js          ← /api/admin/* (admin order operations)
│   │
│   └── app.js
│
├── scripts/
│   └── seed.js                      ← apparel products + upsert admin from env
│
├── server.js
├── package.json
├── .env.example
└── .gitignore
```

> [!NOTE]
> `auth.controller.js` absorbs `user.controller.js` — only four user operations (register, login, logout, getMe). `admin.routes.js` now exists at `/api/admin` for admin order management, keeping order operations separated from customer order operations cleanly.

---

## 3. Environment Variables (`.env.example`)

```env
PORT=5000

# Local dev: replica set URI (required for transactions — see §4)
MONGO_URI=mongodb://127.0.0.1:27017/shopverse?replicaSet=rs0
# Production (Vercel): replace with your MongoDB Atlas connection string
# MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/shopverse

JWT_SECRET=replace_this_with_a_long_random_string_min_32_chars
JWT_EXPIRES_IN=7d
NODE_ENV=development

# Local dev frontend origin (CORS — not used in production same-origin setup)
CLIENT_URL=http://localhost:5173

# Seed script admin credentials — never hardcode these
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@shopverse.com
ADMIN_PASSWORD=replace_with_strong_password
```

> [!IMPORTANT]
> `JWT_SECRET` must be validated at startup (see §4). The app must refuse to start without it. `MONGO_URI` must include `?replicaSet=rs0` for local development so that `withTransaction()` works. MongoDB Atlas automatically supports replica sets — no extra config needed there.

---

## 4. MongoDB Connection (`src/db/db.js`) ← **C12, C13, C17, C18**

### Local development — replica set requirement (C12, C18)

MongoDB transactions require a replica set. A standalone `mongod` does not support them.

**Option A — Local Windows single-node replica set:**

```powershell
# 1. Stop any running MongoDB service first (if installed as a Windows service):
net stop MongoDB

# 2. Create the database directory if it does not exist:
mkdir C:\data\db -Force

# 3. Start mongod in replica set mode:
mongod --replSet rs0 --dbpath C:\data\db --bind_ip 127.0.0.1

# 4. In a separate terminal, initialize the replica set once:
mongosh --eval "rs.initiate()"

# 5. Verify — the prompt should change to rs0 [primary]:
mongosh --eval "rs.status()"
```

After this one-time setup, start `mongod --replSet rs0 --dbpath C:\data\db --bind_ip 127.0.0.1` for local development sessions, and keep `MONGO_URI=mongodb://127.0.0.1:27017/shopverse?replicaSet=rs0` in `.env`.

**Option B — MongoDB Atlas for local development:**

If you prefer not to run a local replica set, point `MONGO_URI` in `.env` directly to a MongoDB Atlas cluster (`mongodb+srv://...`). MongoDB Atlas clusters run as replica sets by default and support `withTransaction()` with no extra configuration.

---

### Connection implementation (`src/db/db.js`) — C13, C17

The connection module must handle three scenarios safely without creating duplicate connections:

1. **Local dev (`server.js`):** `await connectDB()` before `app.listen()`.
2. **Vercel cold start:** `await connectDB()` inside the Vercel request handler before forwarding the request to Express.
3. **Concurrent cold starts (`readyState === 2`) & warm invocations (`readyState === 1`):** Cache and reuse the in-progress connection promise so concurrent requests share one connection attempt and warm invocations return immediately.

```text
let connectionPromise = null;

async function connectDB() {
  1. If mongoose.connection.readyState === 1:
       return early  ← already connected (warm reuse)
  2. If !connectionPromise:
       connectionPromise = mongoose.connect(process.env.MONGO_URI)
  3. try:
       await connectionPromise
     catch (error):
       connectionPromise = null  ← reset so future requests can retry
       throw error
}
```

> [!NOTE]
> `readyState === 1` means connected; `readyState === 2` means connecting. Caching `connectionPromise` prevents a second `mongoose.connect()` call while the first connection is still in flight (`readyState === 2`).

### Startup validation

`server.js` must validate required environment variables **before** connecting or starting the server:

```text
Startup checks (server.js):
  1. If !process.env.JWT_SECRET → console.error + process.exit(1)
  2. If !process.env.MONGO_URI  → console.error + process.exit(1)
```

### `server.js` — local vs Vercel (C17)

```text
LOCAL (NODE_ENV !== "production"):
  1. Validate env vars
  2. await connectDB()   ← in try/catch; log error and process.exit(1) on failure
  3. app.listen(PORT)
  4. console.log("Server running on http://localhost:" + PORT)

VERCEL (default export request handler):
  1. Validate env vars at module load
  2. export default async function handler(req, res):
       await connectDB() ← ensures DB is connected before Express handles the request
       return app(req, res)
```

See §16 for the complete `server.js` and `vercel.json` setup.

---

## 5. Database Models

### 5.1 User (`user.model.js`)

| Field      | Type     | Constraints                                           |
|------------|----------|-------------------------------------------------------|
| `username` | String   | required, unique, trim                                |
| `email`    | String   | required, unique, lowercase, trim                     |
| `password` | String   | required (bcrypt hash)                                |
| `role`     | String   | enum: `["customer", "admin"]`, default: `"customer"`  |
| timestamps | —        | `{ timestamps: true }`                                |

Unique indexes on `username` and `email` enforce DB-level uniqueness in addition to the controller pre-checks.

---

### 5.2 Product (`product.model.js`) ← **C1**

| Field         | Type       | Constraints                                   |
|---------------|------------|-----------------------------------------------|
| `name`        | String     | required, trim                                |
| `description` | String     | required                                      |
| `price`       | Number     | required, min: 0                              |
| `category`    | String     | required, trim (e.g. "T-Shirts", "Hoodies")   |
| `artist`      | String     | required, trim (TC-003 artist filter)         |
| `sizes`       | [String]   | required, min 1 element (TC-004 variant)      |
| `colors`      | [String]   | required, min 1 element (TC-004 variant)      |
| `imageUrl`    | String     | required                                      |
| `stock`       | Number     | required, min: 0, default: 0 (shared qty)     |
| timestamps    | —          | `{ timestamps: true }`                        |

> [!NOTE]
> `stock` is a single product-level number. It is shared across all size/color combinations for MVP simplicity. The variant selection (size, color) is recorded in the cart and order but does not drive per-variant inventory.

---

### 5.3 Cart (`cart.model.js`) ← **C2**

```
Cart {
  user:  ObjectId → User  (required, unique — one cart per user)
  items: [
    {
      _id:      ObjectId   ← Mongoose auto-generates; used to identify the line item
      product:  ObjectId → Product  (required)
      size:     String     (required — selected variant)
      color:    String     (required — selected variant)
      quantity: Number     (required, min: 1)
    }
  ]
  timestamps: true
}
```

**Merge rule:** When `POST /api/cart/add` is called, search `cart.items` for an existing entry where **both** `product` AND `size` AND `color` match. If found, increment quantity. If not found, push a new subdocument. The `_id` of the subdocument is used by PATCH and DELETE item operations — not `productId` alone.

One document per user. Totals calculated on the backend at read time — not stored.

---

### 5.4 Order (`order.model.js`) ← **C3**

```
Order {
  user:  ObjectId → User  (required)
  items: [
    {
      productId:  ObjectId   (snapshot reference — for admin lookup only)
      name:       String     (snapshot)
      imageUrl:   String     (snapshot)
      price:      Number     (snapshot — price at time of purchase)
      size:       String     (snapshot — variant selected at checkout)
      color:      String     (snapshot — variant selected at checkout)
      quantity:   Number
    }
  ]
  totalAmount: Number  (calculated on backend at checkout)
  status:      String  enum: ["Processing", "Shipped"]
                       default: "Processing"
  timestamps: true
}
```

> [!IMPORTANT]
> `name`, `imageUrl`, `price`, `size`, and `color` are **snapshotted** at checkout. Order history remains accurate even if the product is later edited or deleted. `size` and `color` are part of the snapshot so the customer's confirmation and history show exactly what they ordered.

---

## 6. Complete Endpoint Map

### Legend

- 🔓 Public
- 🔐 Authenticated (`auth.middleware`)
- 🛡️ Admin only (`auth.middleware` + `admin.middleware`)

---

### 6.1 Auth / User Routes → `auth.routes.js` mounted at `/api/users`

| Method | Path          | Access | Controller     | Purpose                          |
|--------|---------------|--------|----------------|----------------------------------|
| POST   | `/register`   | 🔓     | `registerUser` | Create account + set cookie      |
| POST   | `/login`      | 🔓     | `loginUser`    | Verify credentials + set cookie  |
| POST   | `/logout`     | 🔐     | `logoutUser`   | Clear auth cookie                |
| GET    | `/me`         | 🔐     | `getMe`        | Return current user profile      |

> `POST /api/users/register` and `POST /api/users/login` are the two **fixed internship contracts**.

---

### 6.2 Product Routes → `product.routes.js` mounted at `/api/products`

| Method | Path    | Access | Controller          | Purpose                                   |
|--------|---------|--------|---------------------|-------------------------------------------|
| GET    | `/`     | 🔓     | `getProducts`       | Catalogue with search/filter/sort/paginate |
| GET    | `/:id`  | 🔓     | `getProductById`    | Single product detail                     |
| POST   | `/`     | 🛡️     | `createProduct`     | Admin: add product                        |
| PATCH  | `/:id`  | 🛡️     | `updateProduct`     | Admin: partial update (C6)                |
| DELETE | `/:id`  | 🛡️     | `deleteProduct`     | Admin: remove + clean carts (C8)          |

> `GET /api/products` and `GET /api/products/:id` are **fixed internship contracts**.

**Query parameters for `GET /api/products`:** ← **C7**

| Parameter  | Type   | Purpose                                                    |
|------------|--------|------------------------------------------------------------|
| `search`   | String | Escaped regex on `name`, `artist`, `category`              |
| `category` | String | Filter by exact category value                             |
| `artist`   | String | Filter by exact artist value (TC-003)                      |
| `sort`     | String | `price_asc`, `price_desc`, `newest` (default: `newest`)    |
| `page`     | Number | Page number (default: 1)                                   |
| `limit`    | Number | Items per page (default: 12)                               |

---

### 6.3 Cart Routes → `cart.routes.js` mounted at `/api/cart` ← **C2**

| Method | Path                   | Access | Controller         | Purpose                              |
|--------|------------------------|--------|--------------------|--------------------------------------|
| GET    | `/`                    | 🔐     | `getCart`          | Return cart with totals              |
| POST   | `/add`                 | 🔐     | `addToCart`        | Add item or merge qty by variant     |
| PATCH  | `/items/:itemId`       | 🔐     | `updateCartItem`   | Set quantity for a specific line     |
| DELETE | `/items/:itemId`       | 🔐     | `removeCartItem`   | Remove a specific line by subdoc _id |
| DELETE | `/clear`               | 🔐     | `clearCart`        | Empty the cart (called post-checkout)|

> `POST /api/cart/add` is the **fixed internship contract** — preserved exactly.
> `GET /api/cart` serves both `Cart.jsx` page load and `CartContext` initialization.
> `PATCH /items/:itemId` and `DELETE /items/:itemId` use the cart subdocument `_id` — not `productId` — so a user can have two items for the same product in different sizes/colors.

---

### 6.4 Order Routes → `order.routes.js` mounted at `/api/orders`

| Method | Path | Access | Controller      | Purpose                        |
|--------|------|--------|-----------------|--------------------------------|
| POST   | `/`  | 🔐     | `placeOrder`    | Checkout with transaction (C4) |
| GET    | `/`  | 🔐     | `getMyOrders`   | Current user's order history   |

> `POST /api/orders` and `GET /api/orders` are the two **fixed internship contracts**.

---

### 6.5 Admin Routes → `admin.routes.js` mounted at `/api/admin` ← **C9, C3**

| Method | Path                       | Access | Controller        | Purpose                         |
|--------|----------------------------|--------|-------------------|---------------------------------|
| GET    | `/orders`                  | 🛡️     | `getAllOrders`    | All orders with user info       |
| PATCH  | `/orders/:orderId/status`  | 🛡️     | `updateOrderStatus` | Change Processing → Shipped   |

> Separating admin order routes from customer order routes avoids the previous `/all` path hack and keeps admin concerns isolated. Product admin operations remain in `product.routes.js` behind the same middleware pair.

---

## 7. Request / Response Contracts

### 7.1 POST `/api/users/register`

**Request body:**
```json
{
  "username": "yahya123",
  "email": "yahya@example.com",
  "password": "secret123"
}
```

**Success `201`:**
```json
{
  "message": "Registration successful",
  "user": { "_id": "...", "username": "yahya123", "email": "yahya@example.com", "role": "customer" }
}
```
Sets `token` HTTP-only cookie.

**Errors:** `400` missing fields · `409` username exists · `409` email exists · `500` server error

---

### 7.2 POST `/api/users/login`

**Request body:**
```json
{ "email": "yahya@example.com", "password": "secret123" }
```

**Success `200`:**
```json
{
  "message": "Login successful",
  "user": { "_id": "...", "username": "yahya123", "email": "yahya@example.com", "role": "customer" }
}
```
Sets `token` HTTP-only cookie.

**Errors:** `400` missing fields · `401` "Invalid credentials" (same message for wrong email or wrong password) · `500`

---

### 7.3 POST `/api/users/logout`

No body. Requires auth cookie.

**Success `200`:** `{ "message": "Logged out successfully" }` — clears `token` cookie.

---

### 7.4 GET `/api/users/me`

No body. Requires auth cookie.

**Success `200`:**
```json
{ "user": { "_id": "...", "username": "yahya123", "email": "yahya@example.com", "role": "customer" } }
```

---

### 7.5 GET `/api/products`

**Success `200`:**
```json
{
  "products": [
    {
      "_id": "...", "name": "Vintage Fade Tee", "artist": "Luna Rivera",
      "category": "T-Shirts", "price": 34.99,
      "sizes": ["S","M","L","XL"], "colors": ["Black","White"],
      "imageUrl": "...", "stock": 50, "description": "..."
    }
  ],
  "totalPages": 3,
  "currentPage": 1,
  "totalProducts": 36
}
```

---

### 7.6 GET `/api/products/:id`

**Success `200`:** Full product document (same fields as catalogue item above).

**Errors:** `400` invalid product ID · `404` product not found

---

### 7.7 POST `/api/products` (admin)

**Request body:**
```json
{
  "name": "Oversized Hoodie",
  "description": "...",
  "price": 59.99,
  "category": "Hoodies",
  "artist": "Neon Drift",
  "sizes": ["S","M","L","XL","XXL"],
  "colors": ["Grey","Navy"],
  "imageUrl": "https://...",
  "stock": 30
}
```

**Success `201`:** full product document.

**Errors:** `400` missing required fields · `401`/`403` not authorized

---

### 7.8 PATCH `/api/products/:id` (admin) ← **C6**

Body: any subset of product fields (all optional — only send what changes).

```json
{ "price": 54.99, "stock": 25 }
```

**Success `200`:** updated product document.

**Errors:** `400` invalid product ID or no valid fields · `404` not found · `401`/`403`

---

### 7.9 DELETE `/api/products/:id` (admin) ← **C8**

**Controller cleans active carts** before deleting the product (see §12). Historical order snapshots are unaffected because they store name/price/size/color as plain strings.

**Success `200`:** `{ "message": "Product deleted" }`

**Errors:** `400` invalid product ID · `404` not found · `401`/`403`

---

### 7.10 GET `/api/cart`

**Success `200`:**
```json
{
  "cart": {
    "_id": "...",
    "user": "...",
    "items": [
      {
        "_id": "itemId_abc",
        "product": { "_id": "...", "name": "Vintage Fade Tee", "price": 34.99, "imageUrl": "...", "stock": 50 },
        "size": "M",
        "color": "Black",
        "quantity": 2
      }
    ],
    "totalAmount": 69.98
  }
}
```
`totalAmount` = sum of `item.product.price × item.quantity` calculated on the backend.

---

### 7.11 POST `/api/cart/add` ← **C2**

**Request body:**
```json
{ "productId": "...", "size": "M", "color": "Black", "quantity": 1 }
```

**Success `200`:** updated cart (same shape as GET `/api/cart`).

**Merge logic:** find item where `product == productId AND size == size AND color == color`. If found, increment quantity. Otherwise push new subdocument.

**Errors:** `400` missing required fields / invalid productId · `404` product not found · `400` insufficient stock · `400` size/color not in product's available options

---

### 7.12 PATCH `/api/cart/items/:itemId` ← **C2**

**Request body:**
```json
{ "quantity": 3 }
```

**Success `200`:** updated cart.

**Errors:** `400` invalid itemId · `404` cart item not found · `400` quantity < 1 · `400` insufficient stock

---

### 7.13 DELETE `/api/cart/items/:itemId` ← **C2**

No body. `:itemId` is the cart subdocument `_id`.

**Success `200`:** updated cart.

**Errors:** `400` invalid itemId · `404` item not found in cart.

---

### 7.14 DELETE `/api/cart/clear`

**Success `200`:** `{ "message": "Cart cleared" }`

---

### 7.15 POST `/api/orders` ← **C3, C4, C11**

No request body — backend reads the authenticated user's cart from MongoDB.

**Checkout controller execution order (inside `withTransaction`):**

```
1.  Start session and run inside session.withTransaction():
2.    Load cart: findOne({ user: req.user._id }).populate("items.product").session(session)
3.    Return 400 "Cart is empty" if cart is missing or items array is empty
4.    Validate each cart item has a valid product (not deleted)
5.    Aggregate total required quantity per unique productId into a Map (productId → { product, totalQty })
6.    For each unique productId in the Map:
        Run conditional findOneAndUpdate(
          { _id: productId, stock: { $gte: totalQty } },
          { $inc: { stock: -totalQty } },
          { session, new: true }
        )
        If null → abort transaction and return 400 "Insufficient stock: <product.name>"
7.    Build orderItems snapshot array:
        { productId, name, imageUrl, price, size, color, quantity }
8.    Calculate totalAmount = sum(price × quantity)
9.    orderModel.create([{ user, items: orderItems, totalAmount, status: "Processing" }], { session })
10.   Set cart.items = [] and cart.save({ session })
    — transaction commits here if all steps succeed; rolls back automatically on any throw
11. Return 201 with the saved order
```

> [!IMPORTANT]
> Steps 2–10 run inside a single MongoDB session transaction (`withTransaction()`). Total demand is aggregated per unique `productId` and decremented once per product using an atomic `{ stock: { $gte: totalQty } }` filter. If any step fails, Mongoose rolls back all writes. Ordinary CRUD operations outside checkout do **not** use transactions. See §14 for the full step-by-step controller flow and error handling.

**Success `201`:**
```json
{
  "message": "Order placed successfully",
  "order": {
    "_id": "...", "user": "...",
    "items": [
      { "name": "Vintage Fade Tee", "price": 34.99, "size": "M", "color": "Black", "quantity": 2, "imageUrl": "..." }
    ],
    "totalAmount": 69.98,
    "status": "Processing",
    "createdAt": "..."
  }
}
```

**Errors:** `400` empty cart · `400` insufficient stock (names which item) · `500` transaction failure

---

### 7.16 GET `/api/orders`

Returns the authenticated user's own orders only, sorted newest first.

**Success `200`:**
```json
{
  "orders": [
    {
      "_id": "...",
      "items": [
        { "name": "Vintage Fade Tee", "price": 34.99, "size": "M", "color": "Black", "quantity": 2, "imageUrl": "..." }
      ],
      "totalAmount": 69.98,
      "status": "Shipped",
      "createdAt": "..."
    }
  ]
}
```

---

### 7.17 GET `/api/admin/orders` (admin) ← **C9**

**Success `200`:**
```json
{
  "orders": [
    {
      "_id": "...",
      "user": { "_id": "...", "username": "yahya123", "email": "..." },
      "items": [ { "name": "...", "size": "L", "color": "White", "price": 34.99, "quantity": 1, "imageUrl": "..." } ],
      "totalAmount": 34.99,
      "status": "Processing",
      "createdAt": "..."
    }
  ]
}
```

---

### 7.18 PATCH `/api/admin/orders/:orderId/status` (admin) ← **C3, C9, C20**

**Request body:**
```json
{ "status": "Shipped" }
```

**Controller execution order:**
```
1.  Extract orderId from req.params, status from req.body
2.  Validate mongoose.Types.ObjectId.isValid(orderId) → 400 "Invalid order ID"
3.  Validate status is "Shipped" (only valid transition from "Processing")
4.  findById(orderId) → 404 if not found
5.  If order.status === "Shipped" → 400 "Order is already shipped"
6.  findByIdAndUpdate(orderId, { status: "Shipped" }, { new: true })
7.  Return 200 with updated order
```

**Errors:** `400` invalid order ID or invalid status value · `404` order not found · `400` already shipped · `401`/`403`

---

## 8. Route-to-Middleware-to-Controller Mappings

### `auth.routes.js`

```text
POST /register  →  authController.registerUser
POST /login     →  authController.loginUser
POST /logout    →  authMiddleware  →  authController.logoutUser
GET  /me        →  authMiddleware  →  authController.getMe
```

### `product.routes.js`

```text
GET    /     →  productController.getProducts
GET    /:id  →  productController.getProductById
POST   /     →  authMiddleware  →  adminMiddleware  →  productController.createProduct
PATCH  /:id  →  authMiddleware  →  adminMiddleware  →  productController.updateProduct
DELETE /:id  →  authMiddleware  →  adminMiddleware  →  productController.deleteProduct
```

### `cart.routes.js`

```text
GET    /                  →  authMiddleware  →  cartController.getCart
POST   /add               →  authMiddleware  →  cartController.addToCart
PATCH  /items/:itemId     →  authMiddleware  →  cartController.updateCartItem
DELETE /items/:itemId     →  authMiddleware  →  cartController.removeCartItem
DELETE /clear             →  authMiddleware  →  cartController.clearCart
```

### `order.routes.js`

```text
POST /  →  authMiddleware  →  orderController.placeOrder
GET  /  →  authMiddleware  →  orderController.getMyOrders
```

### `admin.routes.js`

```text
GET   /orders                    →  authMiddleware  →  adminMiddleware  →  orderController.getAllOrders
PATCH /orders/:orderId/status    →  authMiddleware  →  adminMiddleware  →  orderController.updateOrderStatus
```

---

## 9. Middleware Detail

### `auth.middleware.js`

Execution order inside `authMiddleware`:

1. Read `req.cookies.token`.
2. If no token → `return res.status(401).json({ message: "Not authenticated" })`.
3. `jwt.verify(token, process.env.JWT_SECRET)`.
4. If verification fails (invalid/expired) → `return res.status(401).json({ message: "Token invalid or expired" })`.
5. Attach `req.user = { _id: decoded._id, role: decoded.role }`.
6. `next()`.

### `admin.middleware.js`

Execution order inside `adminMiddleware`:

1. Read `req.user` (set by auth middleware).
2. If `req.user.role !== "admin"` → `return res.status(403).json({ message: "Admin access required" })`.
3. `next()`.

> [!IMPORTANT]
> `adminMiddleware` is **always** applied after `authMiddleware`. The two are always listed separately in the route definition so the execution chain is explicit and readable. The role comes from the signed JWT — the client cannot modify it.

---

## 10. Authentication and Admin Request Flow

```
HTTP Request
     ↓
Global middleware (cors, cookieParser, express.json)
     ↓
Route match in app.js
     ↓
[auth.middleware] — reads JWT cookie, sets req.user
     ↓
[admin.middleware] — checks role (admin-only routes only)
     ↓
Controller — sequential checks → DB operation → JSON response
     ↓
MongoDB
     ↓
JSON Response
```

### Cookie Configuration ← **C10**

```text
cookie name:  token
httpOnly:     true
secure:       true when NODE_ENV === "production"
sameSite:     "lax" in production  (same-origin setup — frontend and backend on same Vercel domain via rewrite)
              "lax" in development (localhost is same-site)
maxAge:       7 days (matches JWT_EXPIRES_IN)
```

> [!NOTE]
> `SameSite=Lax` works because the frontend rewrite (see §16) makes all `/api` calls same-origin. `SameSite=None` with its stricter requirements is not needed.

### CORS Configuration (in `app.js`)

```text
origin:       process.env.CLIENT_URL   (local dev only — Vercel frontend is same-origin)
credentials:  true
```

In production, same-origin requests from the Vercel frontend do not trigger CORS, so the `CLIENT_URL` setting has no effect on the deployed application.

---

## 11. Registration and Login Controller Flows

### Registration (`registerUser`) — strict `skills.md` order ← **C16, C19**

```
1.  Extract username, email, password from req.body
2.  Validate: all three are present (and strings) → 400 if missing
3.  Normalize: username = username.trim(), email = email.trim().toLowerCase()
4.  Validate non-empty after trimming: if !username || !email || !password.trim() → 400 "All fields are required"
5.  findOne({ username }) → 409 "Username already exists" if found
6.  findOne({ email })    → 409 "Email already exists" if found
7.  bcrypt.hash(password, 10)
8.  userModel.create({ username, email, password: hashedPassword, role: "customer" })
9.  jwt.sign({ _id: user._id, role: user.role }, secret, { expiresIn })
10. res.cookie("token", token, cookieOptions)
11. return res.status(201).json({ message, user: { _id, username, email, role } })
12. catch → duplicate-key error (11000) → 409 | unexpected → 500
```

> Normalization in step 3 + re-validation in step 4 ensures whitespace-only inputs (e.g. `"   "`) return `400` instead of reaching MongoDB, and `"Yahya "` / `"User@Example.COM"` match `"yahya"` / `"user@example.com"`. The Mongoose schema's `trim` and `lowercase` options enforce the same normalization at the DB level as a second layer.

### Login (`loginUser`) — strict `skills.md` order ← **C16, C19**

```
1.  Extract email, password from req.body
2.  Validate: both present → 400 if missing
3.  Normalize: email = email.trim().toLowerCase()
4.  Validate non-empty after trimming: if !email || !password.trim() → 400 "Email and password are required"
5.  userModel.findOne({ email })
6.  If not found → 401 "Invalid credentials"
7.  bcrypt.compare(password, user.password)
8.  If mismatch → 401 "Invalid credentials"
9.  jwt.sign({ _id: user._id, role: user.role }, secret, { expiresIn })
10. res.cookie("token", token, cookieOptions)
11. return res.status(200).json({ message, user: { _id, username, email, role } })
12. catch → 500
```

---

## 12. Product CRUD and Catalogue Controller Flows

### `getProducts` ← **C7, C16**

```
1.  Extract search, category, artist, sort, page, limit from req.query
2.  Parse page and limit as integers; apply defaults: page = 1, limit = 12
    Clamp: page >= 1, limit between 1 and 100
    If page or limit are non-numeric → 400 "Invalid pagination parameters"
3.  Validate sort: allowed values are "newest", "price_asc", "price_desc"
    Unrecognised sort value → silently default to "newest"
4.  Build query object:
      - If search: escape the string → new RegExp(escaped, "i")
                   { $or: [{ name: regex }, { artist: regex }, { category: regex }] }
      - If category: add { category } to query
      - If artist: add { artist } to query
5.  Build sort object:
      - "price_asc"  → { price: 1 }
      - "price_desc" → { price: -1 }
      - "newest"     → { createdAt: -1 }
6.  countDocuments(query)
7.  find(query).sort(sortObj).skip((page-1)*limit).limit(limit)
8.  Return { products, totalPages, currentPage, totalProducts }
```

> RegExp escaping: replace `[.*+?^${}()|[\]\\]` with `\\$&` before constructing the regex. This prevents user input from injecting regex operators.

### `getProductById` ← **C20**

```
1.  Extract id from req.params
2.  Validate mongoose.Types.ObjectId.isValid(id) → 400 "Invalid product ID"
3.  findById(id)
4.  If not found → 404
5.  Return product
```

### `createProduct` (admin)

```
1.  Extract name, description, price, category, artist, sizes, colors, imageUrl, stock from req.body
2.  Validate required fields (including artist, sizes, colors) → 400 if missing
3.  productModel.create({ name, description, price, category, artist, sizes, colors, imageUrl, stock })
4.  Return 201 with product
```

### `updateProduct` (admin) ← **C6 — PATCH, C16, C20**

```
1.  Extract id from req.params
2.  Validate mongoose.Types.ObjectId.isValid(id) → 400 "Invalid product ID"
3.  Whitelist allowed update fields: name, description, price, category, artist, sizes, colors, imageUrl, stock
    Discard any other keys from req.body
4.  If no allowed fields are present → 400 "No valid fields to update"
5.  findById(id) → 404 if not found
6.  findByIdAndUpdate(id, { $set: allowedFields }, { new: true, runValidators: true })
7.  Return updated product
```

> Only the keys explicitly listed in step 3 are written to the database. This prevents unknown fields from being injected via the request body.

### `deleteProduct` (admin) ← **C8, C20**

```
1.  Extract id from req.params
2.  Validate mongoose.Types.ObjectId.isValid(id) → 400 "Invalid product ID"
3.  findById(id) → 404 if not found
4.  updateMany({ "items.product": id }, { $pull: { items: { product: id } } })
    — removes this product from every active cart
5.  findByIdAndDelete(id)
6.  Return 200 { message: "Product deleted" }
```

> Historical order documents store plain string snapshots (name, price, size, color) and a `productId` reference that is now a dangling ObjectId. The order history remains fully readable. No order data is modified.

---

## 13. Cart Controller Flows ← **C2**

### `getCart`

```
1.  findOne({ user: req.user._id }).populate("items.product", "name price imageUrl stock")
2.  If no cart → return { cart: { items: [], totalAmount: 0 } }
3.  Calculate totalAmount = sum of item.product.price * item.quantity
4.  Return cart with totalAmount attached
```

### `addToCart` ← **C11, C20**

```
1.  Extract productId, size, color, quantity from req.body
2.  Validate all four are present, quantity >= 1 → 400
3.  Validate mongoose.Types.ObjectId.isValid(productId) → 400 "Invalid product ID"
4.  findById(productId) on Product → 404 if not found
5.  Validate size is in product.sizes → 400 "Size not available"
6.  Validate color is in product.colors → 400 "Color not available"
7.  findOne({ user: req.user._id }) or create new cart
8.  Search cart.items for existing entry where product == productId AND size == size AND color == color
      If found:
        newQtyForThisLine = existingItem.quantity + quantity
      If not found:
        newQtyForThisLine = quantity
9.  Shared-stock check (C11):
      Aggregate total quantity already in cart for this productId across ALL variant lines:
        otherVariantsTotal = sum of item.quantity for all items where item.product == productId
                             EXCLUDING the existing matched line (if any)
      totalRequired = otherVariantsTotal + newQtyForThisLine
      If product.stock < totalRequired → 400 "Insufficient stock"
10. Apply the change:
      If matched line found: existingItem.quantity = newQtyForThisLine
      If new line:           cart.items.push({ product: productId, size, color, quantity })
11. cart.save()
12. Populate and return cart with totalAmount
```

> **Why this matters:** A product with stock 5 and two cart lines (Black/M qty 3, White/L qty 3) would each pass an individual check of `stock >= quantity`, but the total demand is 6 which exceeds stock. Steps 9–10 prevent this by aggregating all variant quantities for the same productId first.

### `updateCartItem` ← **C11, C20**

```
1.  Extract itemId from req.params, quantity from req.body
2.  Validate mongoose.Types.ObjectId.isValid(itemId) → 400 "Invalid cart item ID"
3.  Validate quantity >= 1 → 400
4.  findOne({ user: req.user._id }) → 404 "Cart not found"
5.  Find item in cart.items where item._id == itemId → 404 "Cart item not found"
6.  findById(item.product) to get current product stock → 404 if product no longer exists
7.  Shared-stock check (C11):
      otherVariantsTotal = sum of item.quantity for all items where item.product == foundItem.product
                           EXCLUDING the item being updated
      totalRequired = otherVariantsTotal + quantity
      If product.stock < totalRequired → 400 "Insufficient stock"
8.  Set item.quantity = quantity
9.  cart.save()
10. Populate and return cart with totalAmount
```

### `removeCartItem` ← **C20**

```
1.  Extract itemId from req.params
2.  Validate mongoose.Types.ObjectId.isValid(itemId) → 400 "Invalid cart item ID"
3.  findOne({ user: req.user._id }) → 404 "Cart not found"
4.  Find index of item where item._id == itemId → 404 "Cart item not found"
5.  Remove item using cart.items.pull(itemId)
6.  cart.save()
7.  Populate and return updated cart with totalAmount
```

### `clearCart`

```
1.  findOne({ user: req.user._id })
2.  If no cart → return 200 { message: "Cart cleared" }  (idempotent)
3.  Set cart.items = []
4.  cart.save()
5.  Return 200 { message: "Cart cleared" }
```

---

## 14. Order Controller Flows ← **C3, C4, C11, C16**

### `placeOrder` (with MongoDB session transaction)

```
1.  Start session: const session = await mongoose.startSession()
2.  Declare outer result holder: let createdOrder = null
3.  try:
      await session.withTransaction(async () => {

4.      Load cart: findOne({ user: req.user._id }).populate("items.product").session(session)
5.      If no cart or cart.items.length === 0 → throw BusinessError "Cart is empty"

6.      Validate each cart item:
          If item.product is null (deleted product) → throw BusinessError "A product is no longer available"

7.      Aggregate total required quantity per unique productId (C11):
          Build a Map: productId → { product, totalQty }
          For each cart item:
            If productId already in Map: add item.quantity to existing totalQty
            Else: set Map entry to { product: item.product, totalQty: item.quantity }

8.      Conditional stock decrement per unique productId (C11):
          For each entry in the Map:
            findOneAndUpdate(
              { _id: productId, stock: { $gte: totalQty } },
              { $inc: { stock: -totalQty } },
              { session, new: true }
            )
            If result is null → throw BusinessError "Insufficient stock: <product.name>"

9.      Build orderItems snapshot from cart items:
          { productId, name, imageUrl, price, size, color, quantity }

10.     Calculate totalAmount = sum(item.price * item.quantity)

11.     const [order] = await orderModel.create(
          [{ user: req.user._id, items: orderItems, totalAmount, status: "Processing" }],
          { session }
        )
        createdOrder = order

12.     Set cart.items = [], cart.save({ session })

      })  ← transaction commits here; rolls back automatically on any throw

13.   Return 201 with { message: "Order placed successfully", order: createdOrder }

    catch (err):
      If err is a BusinessError → return 400 with err.message
      Else → return 500 "Server error"

    finally:
      await session.endSession()
```

> [!IMPORTANT]
> **Aggregated stock (C11):** A cart with Black/M qty 4 and White/L qty 4 against stock 5 — both individual checks pass (4 ≤ 5), but the total demand is 8. Step 6 builds the product Map so each productId's total demand is known before any decrement. Step 7's conditional `{ stock: { $gte: totalQty } }` filter rejects atomically if stock is now insufficient, even against a concurrent checkout.
>
> **Error classification (C16):** Define a lightweight `BusinessError` class in `order.controller.js` (a simple subclass of `Error` with no extra dependencies). The catch block checks `err instanceof BusinessError` to decide between 400 and 500. Unexpected errors are logged server-side only; stack traces are never sent to the client.

### `getMyOrders`

```
1.  find({ user: req.user._id }).sort({ createdAt: -1 })
2.  Return { orders }
```

### `getAllOrders` (admin)

```
1.  find({}).populate("user", "username email").sort({ createdAt: -1 })
2.  Return { orders }
```

### `updateOrderStatus` (admin) ← **C3, C20**

```
1.  Extract orderId from req.params, status from req.body
2.  Validate mongoose.Types.ObjectId.isValid(orderId) → 400 "Invalid order ID"
3.  Validate status === "Shipped" → 400 "Invalid status value"
4.  findById(orderId) → 404 if not found
5.  If order.status === "Shipped" → 400 "Order is already shipped"
6.  findByIdAndUpdate(orderId, { status: "Shipped" }, { new: true })
7.  Return 200 with updated order
```

---

## 15. `app.js` Configuration

```text
express()
  .use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
  .use(cookieParser())
  .use(express.json())

  .use("/api/users",    authRoutes)
  .use("/api/products", productRoutes)
  .use("/api/cart",     cartRoutes)
  .use("/api/orders",   orderRoutes)
  .use("/api/admin",    adminRoutes)
```

No extra middleware, no Vercel-specific handler in `app.js`.

---

## 16. `server.js` and Vercel Deployment ← **C10, C13, C14, C17**

### Local development

`server.js` is the normal Node.js entry point. It awaits `connectDB()` before calling `app.listen()`:

```text
1. Load dotenv
2. Validate required env vars: JWT_SECRET and MONGO_URI must exist → exit(1) if missing
3. await connectDB()  ← in try/catch; log error and exit(1) if connection fails
4. app.listen(PORT)
5. console.log("Server running on http://localhost:" + PORT)
```

### Vercel deployment — two separate Vercel projects

**Backend Vercel project (`backend/`):**

`backend/vercel.json`:
```json
{
  "version": 2,
  "builds": [{ "src": "server.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "server.js" }]
}
```

`server.js` exports an async request handler as the default export for Vercel's Node.js runtime, awaiting `connectDB()` before forwarding the request to Express:

```text
server.js structure (handles both local and Vercel):

  import app from "./src/app.js"
  import { connectDB } from "./src/db/db.js"

  // Validate env vars — always, in both environments
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    console.error("Missing required env vars")
    process.exit(1)
  }

  if (process.env.NODE_ENV !== "production") {
    // Local dev only: connect first, then start the HTTP server
    try {
      await connectDB()
      const PORT = process.env.PORT || 5000
      app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT))
    } catch (error) {
      console.error("Failed to start server:", error)
      process.exit(1)
    }
  }

  // Vercel serverless entry — awaits DB connection before Express handles the request
  export default async function handler(req, res) {
    await connectDB()
    return app(req, res)
  }
```

**Why `await connectDB()` is inside `handler(req, res)` (C17):** Awaiting `connectDB()` inside the Vercel request handler guarantees MongoDB is connected before Express processes any request, even on a cold start. Because `db.js` caches the in-progress `connectionPromise` (handling `readyState === 2`) and returns early when `readyState === 1`, concurrent cold-start requests share the same connection attempt and warm invocations add zero overhead.

---

**Frontend Vercel project (`frontend/`):**

`frontend/vercel.json`:
```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://<backend-vercel-url>/api/:path*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

The `/api/:path*` rewrite must come **before** the SPA fallback. All browser requests to `/api/*` are proxied to the backend. The browser sees them as same-origin requests.

---

**Frontend Axios instance (`src/api/axiosInstance.js`) ← C14:**

```text
baseURL:
  Development (VITE_API_URL is set to "http://localhost:5000/api"):
    → axios.create({ baseURL: "http://localhost:5000/api", withCredentials: true })
  Production (VITE_API_URL is not set or is ""):
    → axios.create({ baseURL: "/api", withCredentials: true })

VITE_API_URL in frontend .env:
  .env.development  → VITE_API_URL=http://localhost:5000/api
  .env.production   → VITE_API_URL=   (empty — omit to use relative /api)
```

All API modules (`auth.api.js`, `product.api.js`, `cart.api.js`, `order.api.js`) import this single shared instance. `withCredentials: true` is set once on the instance and applies to every request automatically — it must never be omitted or the browser will not send the auth cookie.

> [!IMPORTANT]
> The same-origin rewrite means `SameSite=Lax` is correct and sufficient. `SameSite=None` is not needed. The `Secure` flag must still be `true` in production (HTTPS). Never set `withCredentials` to false for any authenticated request.

---

## 17. Seed Data (`scripts/seed.js`) ← **C5**

The seed script is **safe to rerun** (upsert approach — does not delete existing data).

**Execution order:**

```
1.  Connect to MongoDB using MONGO_URI from .env
2.  Read ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD from process.env
    → Exit with error if any are missing
3.  Upsert admin user:
      findOne({ email: ADMIN_EMAIL })
      If not found: bcrypt.hash(ADMIN_PASSWORD, 10)
                    userModel.create({ username, email, password: hash, role: "admin" })
      If found: skip (do not overwrite password)
4.  For each sample product:
      findOne({ name: product.name })
      If not found: productModel.create(product)
      If found: skip
5.  console.log("Seed complete")
6.  Disconnect and exit
```

**Sample product data (12 apparel items):**

| Name | Category | Artist | Sizes | Colors |
|---|---|---|---|---|
| Vintage Fade Tee | T-Shirts | Luna Rivera | S M L XL | Black White |
| Brush Stroke Tee | T-Shirts | Kayo Beats | S M L XL | White Grey |
| Minimal Line Tee | T-Shirts | Neon Drift | S M L XL XXL | Black Olive |
| Color Block Tee | T-Shirts | Luna Rivera | S M L | Red Navy White |
| Oversized Hoodie | Hoodies | Neon Drift | S M L XL XXL | Grey Navy |
| Zip-Up Hoodie | Hoodies | Kayo Beats | S M L XL | Black Cream |
| Tie-Dye Hoodie | Hoodies | Luna Rivera | M L XL | Purple Teal |
| Graphic Hoodie | Hoodies | Mira Sol | S M L XL | White Black |
| Classic Snapback | Hats | Neon Drift | One Size | Black White |
| Embroidered Cap | Hats | Mira Sol | One Size | Navy Olive |
| Bucket Hat | Hats | Kayo Beats | One Size | Beige Black |
| Dad Hat | Hats | Luna Rivera | One Size | Washed Blue Black |

> [!CAUTION]
> Never commit real credentials to version control. The seed script reads `ADMIN_PASSWORD` from `.env` only. The `.env` file must be listed in `.gitignore`.

---

## 18. Internship Test Case Verification ← **C15**

| TC | Actual Description | Backend Coverage |
|---|---|---|
| TC-001 | User Registration & Login | `POST /api/users/register` → 201 + cookie · `POST /api/users/login` → 200 + cookie |
| TC-002 | Protected Route & Admin RBAC Enforcement | `GET /api/users/me` requires auth cookie (401 without) · `POST /api/products` requires admin role (403 for customer) · `GET /api/admin/orders` requires admin (403 for customer) |
| TC-003 | Product Catalog Filtering, Search & Pagination | `GET /api/products?search=` · `?category=` · `?artist=` · `?sort=` · `?page=` · `?limit=` |
| TC-004 | Product Details & Variant Selection | `GET /api/products/:id` returns `sizes` and `colors` · `POST /api/cart/add` requires and validates `size` and `color` |
| TC-005 | Persistent Shopping Cart Operations | `GET /api/cart` · `POST /api/cart/add` (merge by variant) · `PATCH /api/cart/items/:itemId` · `DELETE /api/cart/items/:itemId` · `DELETE /api/cart/clear` |
| TC-006 | Simulated Checkout & Order History | `POST /api/orders` (transaction: validate stock → create order → decrement → clear cart) · `GET /api/orders` returns orders with `status` field |

All six test cases are covered. No internship endpoint path or HTTP method has been changed.

---

## 19. Backend Testing Checklist

### Auth (TC-001, TC-002)

- [ ] `POST /api/users/register` — missing fields returns 400
- [ ] `POST /api/users/register` — whitespace-only username/email returns 400
- [ ] `POST /api/users/register` — duplicate username returns 409
- [ ] `POST /api/users/register` — duplicate email returns 409
- [ ] `POST /api/users/register` — email is normalized before duplicate check ("User@Example.COM" → "user@example.com")
- [ ] `POST /api/users/register` — success returns 201 + sets cookie, no password in response
- [ ] `POST /api/users/login` — missing fields returns 400
- [ ] `POST /api/users/login` — wrong email returns 401
- [ ] `POST /api/users/login` — wrong password returns 401 (same message as wrong email)
- [ ] `POST /api/users/login` — success returns 200 + sets cookie
- [ ] `POST /api/users/logout` — without cookie returns 401
- [ ] `POST /api/users/logout` — with cookie returns 200 + clears cookie
- [ ] `GET /api/users/me` — without cookie returns 401 (TC-002 protected route)
- [ ] `GET /api/users/me` — with cookie returns user (no password field)

### Products (TC-002, TC-003, TC-004)

- [ ] `GET /api/products` — returns paginated list with artist, sizes, colors
- [ ] `GET /api/products?search=...` — escaped regex matches name/artist/category
- [ ] `GET /api/products?category=Hoodies` — filters correctly
- [ ] `GET /api/products?artist=Luna+Rivera` — TC-003 artist filter
- [ ] `GET /api/products?sort=price_asc` — sorted by price ascending
- [ ] `GET /api/products?sort=price_desc` — sorted by price descending
- [ ] `GET /api/products?page=abc` — returns 400 invalid pagination
- [ ] `GET /api/products?sort=invalid` — silently defaults to newest
- [ ] `GET /api/products/:id` — returns full product including sizes and colors (TC-004)
- [ ] `GET /api/products/:id` — malformed ObjectId returns 400 (not 500 CastError)
- [ ] `GET /api/products/:id` — valid non-existent ID returns 404
- [ ] `POST /api/products` — without auth returns 401 (TC-002)
- [ ] `POST /api/products` — with customer auth returns 403 (TC-002 RBAC)
- [ ] `POST /api/products` — with admin auth + valid body returns 201
- [ ] `PATCH /api/products/:id` — malformed ObjectId returns 400 (not 500 CastError)
- [ ] `PATCH /api/products/:id` — admin partial update with whitelisted fields returns 200
- [ ] `PATCH /api/products/:id` — unknown fields in body are silently discarded
- [ ] `DELETE /api/products/:id` — malformed ObjectId returns 400 (not 500 CastError)
- [ ] `DELETE /api/products/:id` — removes product and cleans active carts

### Cart (TC-004, TC-005)

- [ ] `GET /api/cart` — unauthenticated returns 401
- [ ] `GET /api/cart` — empty cart returns empty items array and totalAmount 0
- [ ] `POST /api/cart/add` — malformed `productId` returns 400 (not 500 CastError)
- [ ] `POST /api/cart/add` — missing size/color returns 400 (TC-004)
- [ ] `POST /api/cart/add` — invalid size not in product.sizes returns 400
- [ ] `POST /api/cart/add` — invalid color not in product.colors returns 400
- [ ] `POST /api/cart/add` — adds new variant line, returns populated cart
- [ ] `POST /api/cart/add` — same productId + same size + same color merges quantity
- [ ] `POST /api/cart/add` — same productId + different size creates separate line (TC-005)
- [ ] `POST /api/cart/add` — combined variants of same product exceed stock → 400 (C11)
- [ ] `PATCH /api/cart/items/:itemId` — malformed `itemId` returns 400 (not 500 CastError)
- [ ] `PATCH /api/cart/items/:itemId` — changes quantity, shared stock check passes
- [ ] `PATCH /api/cart/items/:itemId` — combined quantities exceed stock → 400 (C11)
- [ ] `PATCH /api/cart/items/:itemId` — valid nonexistent `itemId` returns 404
- [ ] `DELETE /api/cart/items/:itemId` — malformed `itemId` returns 400 (not 500 CastError)
- [ ] `DELETE /api/cart/items/:itemId` — valid nonexistent `itemId` returns 404
- [ ] `DELETE /api/cart/items/:itemId` — removes correct line by subdoc _id
- [ ] `DELETE /api/cart/clear` — empties cart (idempotent — works on already-empty cart)

### Orders (TC-006)

- [ ] `POST /api/orders` — empty cart returns 400
- [ ] `POST /api/orders` — two variants together exceed product stock → 400 (C11)
- [ ] `POST /api/orders` — success returns 201 with size/color in item snapshots
- [ ] `POST /api/orders` — cart is cleared after success
- [ ] `POST /api/orders` — stock is decremented by aggregated quantity per productId (not per line)
- [ ] `POST /api/orders` — status is "Processing" on creation
- [ ] `POST /api/orders` — concurrent duplicate checkout rolls back one (transaction test)
- [ ] `GET /api/orders` — returns only current user's orders with size/color (TC-006)
- [ ] `GET /api/admin/orders` — customer returns 403 (TC-002)
- [ ] `GET /api/admin/orders` — admin returns all orders with user info
- [ ] `PATCH /api/admin/orders/:orderId/status` — malformed ObjectId returns 400 (not 500 CastError)
- [ ] `PATCH /api/admin/orders/:orderId/status` — invalid status value returns 400
- [ ] `PATCH /api/admin/orders/:orderId/status` — sets status to "Shipped"
- [ ] `PATCH /api/admin/orders/:orderId/status` — already shipped returns 400

### Security

- [ ] Password hash is never returned in any response
- [ ] User cannot read or modify another user's cart
- [ ] User cannot view another user's orders
- [ ] Admin role cannot be set via registration endpoint
- [ ] JWT_SECRET missing at startup → process exits with error
- [ ] JWT secret is read from env (not hardcoded)
- [ ] Admin credentials are read from env in seed script (not hardcoded)
- [ ] Product deletion does not corrupt order history
- [ ] PATCH /api/products/:id ignores unrecognised body fields

---

## 20. Cross-Check: UI Page → Endpoint Coverage

| Frontend Page | Endpoints Used |
|---|---|
| `Register.jsx` | `POST /api/users/register` |
| `Login.jsx` | `POST /api/users/login` |
| `Profile.jsx` | `GET /api/users/me` · `POST /api/users/logout` |
| `Home.jsx` | `GET /api/products` (search, category, artist, sort, paginate) |
| `ProductDetails.jsx` | `GET /api/products/:id` · `POST /api/cart/add` |
| `Cart.jsx` | `GET /api/cart` · `PATCH /api/cart/items/:itemId` · `DELETE /api/cart/items/:itemId` |
| `Checkout.jsx` | `POST /api/orders` |
| `Orders.jsx` | `GET /api/orders` |
| `admin/AdminDashboard.jsx` | `GET /api/admin/orders` · `PATCH /api/admin/orders/:orderId/status` |
| `admin/ManageProducts.jsx` | `GET /api/products` · `POST /api/products` · `PATCH /api/products/:id` · `DELETE /api/products/:id` |

All pages have full endpoint coverage. No UI interaction is missing a backend endpoint. No backend endpoint is unconnected to a UI interaction.

---

## 21. Additional Validation Requirements ← **C16, C19, C20**

These validation requirements must be implemented exactly where the plan already places them. No new files or layers are introduced.

| Concern | Location | Requirement |
|---|---|---|
| Pagination bounds | `getProducts` controller, step 2 | Parse page/limit as integers; clamp page ≥ 1; clamp limit to 1–100; return 400 on non-numeric input |
| Sort whitelist | `getProducts` controller, step 3 | Allowed: `newest`, `price_asc`, `price_desc`. Unrecognised → silent default `newest` |
| PATCH field whitelist | `updateProduct` controller, step 3 | Allow only: `name`, `description`, `price`, `category`, `artist`, `sizes`, `colors`, `imageUrl`, `stock`. Discard all other keys silently |
| Input normalization & whitespace check | `registerUser` and `loginUser`, steps 3–4 | `username.trim()`, `email.trim().toLowerCase()`, then validate non-empty (`!username \|\| !email \|\| !password.trim()`) → 400 before any DB lookups |
| Invalid ObjectId guard | `getProductById`, `updateProduct`, `deleteProduct`, `addToCart`, `updateCartItem`, `removeCartItem`, `updateOrderStatus` | Check `mongoose.Types.ObjectId.isValid(id)` before querying → return 400 instead of letting Mongoose CastError return 500 |
| JWT_SECRET validation | `server.js`, before `connectDB()` | `if (!process.env.JWT_SECRET) { console.error("JWT_SECRET missing"); process.exit(1) }` |
| Transaction error classification | `placeOrder` catch block | `BusinessError` class defined locally in `order.controller.js` — not a shared utility. Catch checks `instanceof BusinessError` → 400; else → 500 with generic message |

---

## 22. Final Consistency Review

### Models ✅

| Model | Fields | Notes |
|---|---|---|
| User | username, email, password, role, timestamps | unique indexes on username + email |
| Product | name, description, price, category, artist, sizes, colors, imageUrl, stock, timestamps | sizes/colors are `[String]` arrays; stock shared across variants |
| Cart | user (ref), items[{ _id, product (ref), size, color, quantity }], timestamps | unique index on user; one cart per user |
| Order | user (ref), items[{ productId, name, imageUrl, price, size, color, quantity }], totalAmount, status, timestamps | status enum: ["Processing","Shipped"]; all item fields are plain-string snapshots |

All fields required by all endpoints are present. No unused model field exists.

### Endpoints ✅

| Count | Route group |
|---|---|
| 4 | `/api/users` — register, login, logout, me |
| 5 | `/api/products` — list, detail, create, patch, delete |
| 5 | `/api/cart` — get, add, update item, remove item, clear |
| 2 | `/api/orders` — place, get mine |
| 2 | `/api/admin` — get all orders, update status |
| **18 total** | |

The 7 internship-specified endpoints are all present and unmodified. The 11 additional endpoints each map to a named UI interaction.

### Controller execution order ✅

Every controller follows the `skills.md` §3 sequence:

1. Extract values from request
2. Validate inputs
3. Check whether record exists
4. Check ownership / authorization where required
5. Return early on failure
6. Perform DB operation
7. Return success response
8. Catch unexpected errors

The only deliberate deviation is `placeOrder`, which uses `withTransaction` around steps 6–7. The sequential logic is still visible and readable inside the transaction callback.

### Middleware ✅

- `authMiddleware` always runs before `adminMiddleware` on every admin route.
- Both are listed explicitly on every route definition — no middleware is applied via router-level `use()` that might be hard to see.
- `req.user` is set only from the verified JWT payload — the client cannot supply it.

### Checkout transaction ✅

- Session started → `withTransaction` wraps: cart load → item validation → product Map aggregation → conditional decrement → order create → cart clear.
- Conditional `findOneAndUpdate` with `{ stock: { $gte: totalQty } }` is atomic per product.
- If any step throws, Mongoose rolls back all writes.
- `BusinessError` → 400; unexpected → 500.
- Requires `?replicaSet=rs0` locally; Atlas supplies this automatically.

### Inventory consistency ✅

- Cart add: aggregates all existing variant quantities for the same productId + new quantity before checking stock.
- Cart update: aggregates all other variant quantities for the same productId + new desired quantity.
- Checkout: builds a productId Map of total demand, then uses conditional decrement per productId — not per cart line.
- Stock is never decremented more than once per product per checkout.

### Internship test cases ✅

| TC | Status |
|---|---|
| TC-001 — User Registration & Login | Covered by `POST /api/users/register` + `POST /api/users/login` |
| TC-002 — Protected Route & Admin RBAC | Covered by `auth.middleware` (401) + `admin.middleware` (403) on all protected routes |
| TC-003 — Product Catalog Filtering, Search & Pagination | Covered by `GET /api/products` with `search`, `category`, `artist`, `sort`, `page`, `limit` |
| TC-004 — Product Details & Variant Selection | Covered by `GET /api/products/:id` returning `sizes`/`colors` + `POST /api/cart/add` validating and storing `size`/`color` |
| TC-005 — Persistent Shopping Cart Operations | Covered by all five cart endpoints; cart is DB-persisted per user |
| TC-006 — Simulated Checkout & Order History | Covered by `POST /api/orders` (transaction checkout) + `GET /api/orders` (order history with status) |

### Frontend endpoint coverage ✅

All 10 frontend pages map to backend endpoints. See §20.

### Vercel deployment ✅

| Concern | Resolution |
|---|---|
| Local transactions | `?replicaSet=rs0` in `MONGO_URI`, Windows single-node replica set setup (`C:\data\db`) + Atlas option documented in §4 |
| Vercel cold start | `await connectDB()` inside `handler(req, res)` in `server.js` before forwarding to `app(req, res)` |
| Concurrent & warm invocations | `db.js` caches `connectionPromise` (handles `readyState === 2`) and returns early when `readyState === 1` |
| Axios dev/prod | Dev: `http://localhost:5000/api`; prod: `/api` (same-origin via rewrite) |
| `withCredentials` | Set once on shared Axios instance — applies to every request |
| Cookie flags | `httpOnly: true`, `secure: true` in production, `sameSite: "lax"` |
| SameSite | `Lax` works because frontend `/api` rewrite makes calls same-origin |
| Env validation | `JWT_SECRET` and `MONGO_URI` checked at startup before any connections |

### Remaining blockers — none

No implementation blockers identified. All four corrections from this round (C17–C20) are incorporated. The plan is internally consistent.

---

## 23. Open Decisions for Review

| # | Decision | Reason | Alternative |
|---|----------|--------|-------------|
| 1 | `auth.controller.js` handles register, login, logout, getMe | Only 4 user operations; one file is simpler to explain | Split into `auth.controller.js` + `user.controller.js` |
| 2 | Stock is shared across all size/color variants (not per-variant) | Simplest approach for MVP; no variant inventory needed | Add `variants: [{ size, color, stock }]` subdocument |
| 3 | Cart total calculated at read time, not stored | Always accurate; no sync risk | Store `totalAmount` on Cart document |
| 4 | Stock check at cart-add uses aggregation but no reservation; transaction re-validates atomically | Simple MVP; true reservation requires TTL-based locks | No change needed for MVP |
| 5 | `POST /api/orders` reads server-side cart — no body from client | Prevents price/quantity tampering from the browser | Accept order body from client (less secure) |
| 6 | `PATCH /api/admin/orders/:orderId/status` only accepts "Shipped" | Only two statuses; validates the one valid transition | Accept any enum value for future-proofing |
| 7 | Role embedded in JWT, not re-read from DB per request | No DB round-trip per request; role changes take effect at next login | Re-fetch user from DB in auth middleware |
| 8 | `deleteProduct` cleans carts but leaves dangling `productId` reference in order snapshots | Order snapshots remain fully readable via plain-string fields | Null out `productId` in historical orders too |
| 9 | Seed is upsert-safe and reads admin credentials from env | Safe to rerun; no hardcoded passwords | Destructive reset variant for a clean slate |
| 10 | Frontend rewrite in `frontend/vercel.json` → same-origin `/api` → `SameSite=Lax` | Avoids `SameSite=None` complexity | Separate subdomain backend with `SameSite=None; Secure` |
