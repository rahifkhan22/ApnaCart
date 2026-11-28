# ShopVerse — Coding Style Guide (`skills.md`)

## 1. Purpose

Build ShopVerse using a coding style that is familiar to me from my previous authentication and CRUD practice projects.

The objective is not simply to follow my folder structure. It is to preserve:

- How I organize files and folders.
- How I name routes, controllers, models and middleware.
- How I write authentication.
- The order in which I perform checks and database operations.
- How I write CRUD operations.
- How I connect the frontend to the backend.
- How I use React and Context API.

**Most important:** When I open a controller, I should recognize the logic immediately and understand why each line is there.

Do not introduce advanced architecture just because it is considered a professional practice. Use the simplest approach that meets the requirements.

---

## 2. Project context

**Project:** ShopVerse

**Type:** Basic MERN e-commerce CRUD prototype.

**Top-level folders:**
- `backend/`
- `frontend/`

**Technology stack:**

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcrypt |
| API communication | Axios |
| Routing | React Router |
| Global state | Context API |
| Deployment | Vercel |
| Database hosting | MongoDB Atlas |

Use JavaScript and JSX. Do not introduce TypeScript unless explicitly approved.

No Redux, Clerk, Prisma or unnecessary third-party abstractions.

---

## 3. My coding philosophy

My preferred implementation style is explicit and sequential.

I prefer to see each operation happening in a predictable order rather than hiding simple logic inside multiple helper functions.

### Preferred controller execution order

1. Extract values from the request.
2. Validate inputs.
3. Check whether the required record exists.
4. Check ownership or authorization where necessary.
5. Return early if a condition fails.
6. Perform the database operation.
7. Return a success response.
8. Catch unexpected errors.

Use clear `if` conditions and early returns.

Example:

```js
if (!user) {
    return res.status(404).json({
        message: "User not found"
    });
}
```

Avoid unnecessary nesting and abstractions.

### Important

Do not treat code style as merely a formatting preference.

The order of the operations is important. I should be able to follow the code from beginning to end without having to jump across several files to understand a simple operation.

---

## 4. Authentication writing style

Use the basic authentication approach from my authentication practice project.

Do not use Clerk.

### Registration flow

The registration controller must follow this recognizable order:

1. Extract username, email and password.
2. Validate required fields.
3. Check whether the username already exists.
4. If it exists, return an error.
5. Check whether the email already exists.
6. If it exists, return an error.
7. Hash the password using bcrypt.
8. Create the user in MongoDB.
9. Generate the JWT.
10. Set the authentication cookie.
11. Return the response without exposing the password hash.

Example:

```js
async function registerUser(req, res) {
    try {
        const { username, email, password } = req.body;

        // Validate inputs first.

        const existingUsername =
            await userModel.findOne({ username });

        if (existingUsername) {
            return res.status(409).json({
                message: "Username already exists"
            });
        }

        const existingEmail =
            await userModel.findOne({ email });

        if (existingEmail) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const hashedPassword =
            await bcrypt.hash(password, 10);

        const user = await userModel.create({
            username,
            email,
            password: hashedPassword
        });

        // Generate JWT and set cookie here.

        return res.status(201).json({
            message: "Registration successful",
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Registration failed:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
}
```

The example illustrates the required code order. Adapt the final field names and authentication implementation to the approved project contract.

Database unique indexes must enforce username/email uniqueness as well. Handle duplicate-key errors because two simultaneous registrations can pass the preliminary checks.

### Login flow

1. Extract login identifier and password.
2. Validate inputs.
3. Find the user.
4. Return an authentication error if the user doesn't exist.
5. Compare the password using `bcrypt.compare`.
6. Return an authentication error if the password is incorrect.
7. Generate JWT.
8. Set the HTTP-only cookie.
9. Return safe user information.

Do not expose password hashes or reveal which credential was incorrect.

### Authentication security

- JWT secret must come from environment variables.
- Tokens must have an expiry.
- Use HTTP-only cookies.
- Configure production `Secure`, `SameSite` and CORS settings correctly.
- Use a logout endpoint to clear the cookie.
- Never trust user IDs or roles supplied by the frontend.
- Never store plaintext passwords.
- Never commit real secrets or `.env` files.

---

## 5. Backend folder structure

Use this as the preferred starting point. Adjust it only when necessary.

```text
backend/
│
├── src/
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── product.controller.js
│   │   ├── cart.controller.js
│   │   └── order.controller.js
│   │
│   ├── db/
│   │   └── db.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   └── admin.middleware.js
│   │
│   ├── models/
│   │   ├── user.model.js
│   │   ├── product.model.js
│   │   ├── cart.model.js
│   │   └── order.model.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── product.routes.js
│   │   ├── cart.routes.js
│   │   ├── order.routes.js
│   │   └── admin.routes.js
│   │
│   └── app.js
│
├── server.js
├── package.json
└── .env.example
```

Only create files that are actually needed.

### Folder responsibilities

| Folder | Role |
|---|---|
| controllers | Request handling, sequential logic and database operations |
| db | MongoDB connection |
| middlewares | Authentication and authorization checks |
| models | Mongoose schemas |
| routes | Express endpoints and controller mapping |
| services | Genuine integrations or reusable operations that need separation |
| app.js | Express configuration and route mounting |
| server.js | Environment setup, database connection and server startup |

### Module conventions

Follow the module system used in the selected project scaffold.

Do not mix CommonJS and ES modules.

Prefer familiar naming conventions such as:

- `auth.controller.js`
- `auth.routes.js`
- `auth.middleware.js`
- `user.model.js`

---

## 6. Controllers and CRUD implementation

Use direct Mongoose operations inside controllers wherever practical.

Familiar methods include:

- `findOne()`
- `findById()`
- `find()`
- `create()`
- `findByIdAndUpdate()`
- `findByIdAndDelete()`
- `save()`

For update/delete:

1. Read the ID.
2. Validate the ID.
3. Find the record.
4. Check whether it exists.
5. Check ownership or role if required.
6. Perform the operation.
7. Return the response.

Do not introduce:

- Repository patterns.
- Generic CRUD factories.
- Unnecessary controller classes.
- Excessive helper functions.
- Unnecessary service layers.
- Complex dependency injection.

Keep the main logic visible.

---

## 7. Routes

Routes should explicitly connect an HTTP method to middleware and a controller.

Example:

```js
const router = express.Router();

router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);

router.get(
    "/me",
    authMiddleware,
    userController.getProfile
);

export default router;
```

Rules:

- Define routes in their respective route files.
- Import relevant controllers and middleware.
- Apply authentication middleware only where needed.
- Apply admin middleware after authentication.
- Keep `app.js` focused on mounting routers and configuring Express.
- Do not scatter route declarations throughout controllers.

### Fixed API contracts

Preserve the internship documentation's specified endpoints and methods:

```text
POST /api/users/register
POST /api/users/login

GET  /api/products
GET  /api/products/:id

POST /api/cart/add

POST /api/orders
GET  /api/orders
```

Additional endpoints must be planned around real frontend interactions.

Never silently rename or modify the documented endpoints.

---

## 8. Middleware

### Authentication middleware

The flow should be:

1. Read JWT from the cookie.
2. Check whether the token exists.
3. Verify it using the JWT secret.
4. Attach the verified user ID to the request.
5. Call `next()`.

Return `401` when authentication fails.

### Admin middleware

1. Read the verified user identity.
2. Check the user's actual role.
3. Return `403` if the user is not an admin.
4. Call `next()` if authorized.

Do not trust frontend role state.

### Request flow

```text
HTTP Request
     ↓
Global middleware
     ↓
Authentication middleware
     ↓
Admin middleware (if required)
     ↓
Route controller
     ↓
MongoDB
     ↓
JSON Response
```

Keep middleware simple and focused.

---

## 9. Models

Use only the fields required by the approved MVP.

### User

- username
- email
- password
- role

### Product

- name
- description
- price
- category
- image URL
- stock

### Cart

- user reference
- product references
- quantities

### Order

- user reference
- product information snapshots
- quantities
- prices
- total
- simulated order status

Use Mongoose schema validation, references and timestamps where required.

Important rules:

- Use unique indexes for unique fields.
- Never send password hashes to the frontend.
- Store order item price/name snapshots.
- Calculate cart and order totals on the backend.
- Check product availability before accepting checkout.
- Do not unnecessarily complicate inventory management.

---

## 10. Services folder

My previous projects used services for genuine external integrations, such as ImageKit and email delivery.

Maintain that approach.

Use services when there is a real reason, such as:

- External image storage.
- Email integration.
- A reusable multi-step external operation.

Do not automatically create a service for every model.

Direct controller-to-model communication is acceptable for basic CRUD operations.

If products use existing image URLs, we do not need an image-storage service.

---

## 11. Frontend coding style

The React implementation should remain beginner-friendly.

Use:

- Functional components.
- JSX.
- `useState`.
- `useEffect`.
- Props.
- React Router.
- Axios.
- Context API.

Avoid Redux, advanced custom hooks, complex reducers and unnecessary optimizations.

### Preferred frontend structure

```text
frontend/
│
├── src/
│   ├── api/
│   │   ├── auth.api.js
│   │   ├── product.api.js
│   │   ├── cart.api.js
│   │   └── order.api.js
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── ProductCard.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── CartContext.jsx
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
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
└── package.json
```

Do not create unused components or pages.

### API integration

Keep Axios calls in simple API modules.

Components should be able to call readable functions such as:

```js
getProducts();
loginUser();
addToCart();
getOrders();
```

Use a simple shared Axios instance where it helps maintain the API URL and cookie credentials consistently.

For cookie authentication, configure `withCredentials` and backend CORS correctly.

### Context API

Use two contexts.

**AuthContext**

- Current user.
- Authentication/loading state.
- Login.
- Register.
- Logout.
- Refresh current user.

**CartContext**

- Current cart.
- Load cart.
- Add item.
- Update quantity.
- Remove item.
- Clear cart after checkout.

MongoDB remains the permanent source of cart data. Context API keeps the React interface synchronized with it.

Do not put every piece of application state into one context.

---

## 12. UI conventions

Store name: **ShopVerse**.

Use the screenshots of my existing HTML/CSS/JS ShopVerse project as visual references.

Preserve the general visual direction where useful:

- Black navigation header.
- Clean light background.
- Product cards and product images.
- Simple search and filtering.
- Coral action buttons.
- Cart drawer/page.
- Responsive layout.

The screenshots are a reference, not a strict feature checklist.

Use Stitch for the UI design and then implement the approved design with simple React components.

Do not add unnecessary wishlist, payment, reviews, coupons or analytics features.

---

## 13. Implementation workflow

### Backend first

1. Inspect existing files.
2. Initialize the backend.
3. Connect MongoDB.
4. Create models.
5. Implement registration/login/logout/profile.
6. Implement authentication/admin middleware.
7. Implement product CRUD and catalogue.
8. Implement cart operations.
9. Implement simulated checkout and orders.
10. Seed sample products.
11. Test all endpoints and permissions.

Do not begin the frontend while the backend contract is still changing.

### Frontend second

1. Design screens using Stitch.
2. Map each UI interaction to an approved backend endpoint.
3. Implement React components and pages.
4. Implement AuthContext and CartContext.
5. Integrate APIs using Axios.
6. Test complete customer and admin flows.

### Deployment

1. Configure Vercel projects.
2. Configure MongoDB Atlas.
3. Configure environment variables.
4. Configure CORS and cookie settings.
5. Deploy both applications.
6. Test every important flow on the deployed URLs.

---

## 14. Strictly avoid

Do not introduce these without explicit approval:

- Redux.
- Clerk.
- OAuth/social login.
- Payment gateways.
- Microservices.
- Redis.
- WebSockets.
- Complex React state management.
- Repository pattern.
- Unnecessary service layers.
- Generic CRUD abstractions.
- Complex transactions for ordinary CRUD.
- Optimistic concurrency.
- Advanced caching.
- Multi-vendor architecture.
- Reviews and ratings.
- Unnecessary Docker deployment complexity.

Docker is optional and must not delay the MVP.

---

## 15. Instructions for Antigravity

Before creating any implementation plan:

1. Read this skills.md.
2. Inspect the existing codebase.
3. Understand the existing module system and naming style.
4. Plan around actual user interactions.
5. Define every necessary endpoint before implementation.
6. Preserve documented endpoint contracts.
7. Keep the controller flow sequential and recognizable.
8. Identify unnecessary features and files.
9. Review the complete plan before handing it to OpenCode.

Do not invent a new architecture.

---

## 16. Instructions for OpenCode

Before implementing:

1. Read skills.md.
2. Read the approved implementation plan.
3. Inspect the existing repository.
4. Follow the actual project conventions.
5. Implement only the approved functionality.

During implementation:

- Keep controller logic explicit.
- Follow the agreed order of checks and operations.
- Preserve endpoint paths and methods.
- Use the approved folder structure.
- Do not create unnecessary abstractions.
- Do not change the API contract to simplify frontend implementation.
- Test every implemented endpoint.
- Report changed files and actual test results.

Do not claim a build, test or deployment passed unless it has actually been executed.

---

## 17. Definition of done

ShopVerse should support:

- Registration, login and logout.
- User profile management.
- JWT-based protected routes.
- Customer/admin roles.
- Product Create, Read, Update and Delete.
- Product catalogue, search and filtering.
- Product details.
- Persistent shopping cart.
- Quantity updates and item removal.
- Simulated checkout.
- Order history.
- Admin-only operations.
- Vercel deployment.

All documented test-case endpoints must remain compatible.

The finished code must be understandable enough for me to explain:

- What each folder does.
- How routes connect to controllers.
- How middleware protects routes.
- How authentication works.
- How MongoDB stores the records.
- How React calls the backend.
- How Context API manages authentication and cart state.

---

## Final principle

**Build the simplest application that meets the requirements, using the coding style I already recognize.**

A working CRUD application that I can confidently explain is more valuable than an advanced architecture I cannot comfortably understand.

---

## 18. Zero-Cost Development Policy (Non-Negotiable)

**ShopVerse must be developed, tested, and deployed with a total additional cost of ₹0.**

This is a strict project requirement, not a preference.

### Rules

- Use free and open-source tools, libraries, frameworks, and dependencies.
- Use only genuinely free hosting and database tiers.
- MongoDB: use local MongoDB or the MongoDB Atlas M0 free tier.
- Hosting: use Vercel's free tier, provided the project remains within its permitted limits.
- AI coding tools and models: use free models and free usage allowances only.
- Do not use paid APIs, paid SDKs, paid subscriptions, or services requiring credits.
- Do not introduce paid image storage, email services, analytics, or other external integrations.
- Checkout must remain simulated. Do not integrate a real payment gateway.
- Never upgrade a free service or enable paid usage without my explicit approval.
- Do not enter payment details or activate a paid trial.
- Monitor free-tier limitations and usage restrictions.

### If a free-tier limitation is encountered

1. Stop before using a paid alternative.
2. Explain the limitation.
3. Identify a genuinely free alternative.
4. Wait for approval if the alternative changes the architecture or project scope.

### Responsibility

Antigravity and OpenCode must follow this policy throughout planning and implementation.

**Final rule: If something requires payment, do not use it. Find a free alternative. The target additional project cost is ₹0.**
