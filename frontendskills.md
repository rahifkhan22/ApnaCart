# Frontend Skills — ShopVerse

## 1. Main principle: simple, clear, working React

The goal is to build a frontend that is easy to read, understand, debug, and maintain.

- Prefer the simplest solution that correctly handles the requirement.
- Write code that a React beginner who understands components, props, state, hooks, routing, and context can follow.
- Use normal React patterns. Do not introduce architecture just to make the code look advanced.
- Do not over-engineer. Avoid unnecessary abstractions, wrappers, custom hooks, utility layers, factories, providers, configuration files, and design patterns.
- Do not compress code to save lines. Clear, explicit code is better than clever code.
- Do not create a reusable component until reuse is real or the component has a clear independent responsibility.
- Do not duplicate substantial logic. Extract it only when doing so makes the code easier to understand.
- Every piece of code must have a purpose in the current application.

**The simplest correct implementation is preferred over the most sophisticated implementation.**

## 2. Use only what is needed

This is a strict rule.

- Do not add a package because it is popular. First check whether the project already has what is needed.
- Do not add a library when a small amount of clear React or JavaScript can solve the requirement safely.
- Do not install a second library for something already handled by an existing dependency.
- Do not add state-management libraries, form libraries, data-fetching libraries, animation libraries, icon libraries, or UI frameworks unless the approved project requirements genuinely need them.
- Use the dependencies already present in `package.json` wherever possible.
- Before adding a dependency, explain what exact problem it solves and why the existing stack cannot solve it simply. Wait for approval if it changes the approved stack.
- Do not add features that were not requested or approved.
- Do not create placeholder files, empty components, unused hooks, speculative utilities, or future-proofing code.

### No unused code — mandatory

Before finishing a stage:

- Remove unused imports.
- Remove unused variables, functions, state, props, and constants.
- Remove unused components and files created during the stage.
- Remove commented-out old implementations and debugging logs.
- Do not leave TODOs for work that the current stage claims to have completed.
- Do not create a helper that is called only once unless it clearly improves readability.
- Do not add a dependency that the application does not import and use.
- Run the project's available lint and build/type checks. Fix warnings caused by the implementation, not just errors.

Nothing should exist in the codebase without a current reason.

## 3. React fundamentals and component style

- Use function components and JSX.
- Keep components focused on one clear UI responsibility.
- Use PascalCase for component names and filenames; use camelCase for variables and functions.
- Use named, descriptive functions for event handlers when that makes JSX easier to read, such as `handleLogin` or `handleAddToCart`.
- Keep JSX readable. If a block of JSX becomes difficult to scan, extract a small component with a meaningful name.
- Keep related markup and its simple UI logic together.
- Pass data through props. Do not make a child component reach into unrelated global state when a prop is enough.
- Use `children` only when the component genuinely needs to wrap or compose other UI.
- Avoid deeply nested ternaries and long inline conditions. Use an early return or a clearly named variable instead.
- Use semantic HTML: `header`, `nav`, `main`, `section`, `article`, `form`, `button`, and `footer` where appropriate.
- Use a real `<button>` for actions and an `<a>` or router link for navigation. Do not use clickable `div` elements for ordinary controls.
- Give mapped elements stable keys, normally a database ID. Do not use array indexes as keys when items can be added, removed, reordered, or filtered.

## 4. State and rendering

- Use `useState` for local state that affects what the component renders or how it behaves.
- Keep state as close as possible to the components that need it.
- Lift state to a common parent only when multiple components genuinely need to share it.
- Do not put every value into Context.
- Do not store values in state when they can be calculated from existing props or state.
- Avoid duplicated state. For example, do not separately store both `cartItems` and a `cartCount` that can be calculated from `cartItems`.
- Update arrays and objects immutably. Do not mutate React state directly.
- Use functional state updates when the next value depends on the previous value.
- Do not use `useState` for constants that never change.
- Do not force re-renders to make the UI update. Fix the state/data flow instead.

## 5. Hooks — use them for their actual purpose

### `useState`
Use it for values that change and affect rendering: selected size, selected color, form fields, open/closed menus, and similar UI state.

### `useEffect`
Use it to synchronize with something outside React, such as loading data, browser APIs, subscriptions, or event listeners.

- Do not use an effect to calculate a value that can be calculated during rendering.
- Do not use an effect just because a value changed if normal event handling is enough.
- Include correct dependencies.
- Clean up subscriptions, timers, and event listeners when needed.
- Handle loading, errors, and stale requests for asynchronous effects where relevant.

### `useContext`
Use it when multiple distant components need the same application-level state or actions. Do not use it for state used by one component or a small group of nearby components.

### `useRef`
Use it when a value must persist between renders without causing a re-render, or when directly referencing a DOM element is necessary. Do not use it as a replacement for ordinary state.

### `useMemo` and `useCallback`
Do not add them by default. Use them only when there is a measured or clear performance reason, or when stable references are required by a specific integration. Normal code should remain simple without them.

### Custom hooks
Create a custom hook only when logic is genuinely reused or extracting it makes a component substantially easier to understand. Do not create a custom hook for every small state variable or effect.

## 6. Project structure and file organization

Follow the existing ShopVerse frontend structure if it is already established. Do not reorganize the project without a concrete reason.

A simple structure is preferred, for example:

```text
src/
  components/       # UI pieces used in more than one place or with clear responsibility
  pages/            # Route-level pages
  context/          # Shared application state, only where needed
  services/         # API request functions
  assets/           # Local images and other static assets
  App.jsx
  main.jsx
```

This is a guide, not a requirement to create every folder. If a folder has no real use yet, do not create it.

- Keep route-level pages in `pages` when the project uses that convention.
- Put genuinely shared UI in `components`.
- Keep API calls out of large JSX blocks. Use a small API/service module when it makes calls easier to reuse and test.
- Keep Context providers in `context` if the project uses Context.
- Avoid a separate file for every tiny constant or one-line helper.
- Do not create generic `utils`, `hooks`, `helpers`, or `constants` folders unless there is actual content that belongs there.

## 7. Props and component reuse

- Pass only the props a component needs.
- Use clear prop names, such as `product`, `onAddToCart`, and `isLoading`.
- Keep data ownership clear: the parent or context owns the data; child components display it and report user actions through callbacks.
- Reuse components for repeated UI with the same responsibility, such as a product card or form field.
- Do not turn every small piece of markup into a component.
- Avoid components with many boolean props that create many unrelated display modes. Split them only when the responsibilities are genuinely different.
- Do not pass the entire application state into a component when it needs only one or two values.

## 8. Routing

- Use the React Router version and conventions already installed in the project.
- Keep route definitions explicit and easy to follow.
- Use `Link` or `NavLink` for internal navigation instead of normal page reload links.
- Use route parameters for resource-specific pages, such as a product detail page.
- Use navigation methods only when navigation must happen after an action, such as a successful login.
- Protect admin/customer routes using the simplest clear route guard that fits the existing authentication flow.
- Do not build a custom routing system when React Router is already available.
- Do not add nested route complexity unless the page structure requires it.

## 9. Context API — keep shared state limited

ShopVerse may use two focused contexts if the approved frontend plan requires them:

### AuthContext
Responsible for the authenticated user and authentication actions, such as checking the current session, login, registration, and logout.

### CartContext
Responsible for the current cart and cart actions, such as loading the cart, adding an item, updating quantity, removing an item, and clearing the cart after checkout.

Rules:

- Keep authentication state and cart state separate; they have different responsibilities.
- Do not create a context for every feature.
- Do not put product catalogue data, every form field, modal state, filters, and unrelated UI state into global context.
- Keep provider values and functions straightforward.
- Avoid complicated provider composition or custom state-management frameworks.
- The backend is the source of truth for persistent user/cart data. Context keeps the frontend synchronized with backend responses; it is not a replacement database.
- Handle the initial loading state so the UI does not incorrectly show a logged-out or empty-cart state before checking the backend.

## 10. API calls and backend integration

- Use the existing Axios dependency and configured shared Axios instance if one is already present in the project.
- Keep the API base URL in one clear configuration location. Do not repeat hard-coded backend URLs throughout components.
- Enable `withCredentials` on the shared Axios instance because the backend uses an HTTP-only authentication cookie.
- Do not read, store, or manually attach the HTTP-only JWT cookie in frontend JavaScript. The browser manages it.
- Keep API functions simple and named after the action they perform, such as `getProducts`, `getProductById`, `loginUser`, or `addCartItem`.
- Use the backend's existing endpoint paths and response shapes. Do not invent new endpoints or silently change the backend contract.
- Do not make API requests during render.
- Trigger user-driven requests from event handlers and initial data loading from an appropriate effect or established data-loading pattern.
- Handle request failures. Do not silently swallow errors.
- Show a loading state while a request is pending and a useful error or empty state when it fails or returns no data.
- Prevent duplicate submissions where appropriate, for example by disabling the submit button while a form is submitting.
- Do not optimistically change important cart/order data unless the implementation also handles request failure correctly. Prefer updating the UI from the successful backend response.
- Do not duplicate backend business rules in the frontend as the source of truth. Frontend validation improves usability; the backend remains authoritative.

## 11. Forms and user input

- Use controlled inputs with `value` and `onChange` when React needs to manage the form value.
- Keep form state simple and local unless multiple pages genuinely need it.
- Use appropriate input types: `email`, `password`, `number`, and so on.
- Use HTML validation attributes such as `required`, `min`, and `max` where appropriate.
- Trim and validate user input where useful, but let the backend perform authoritative validation too.
- Show clear validation and API error messages near the relevant form or field.
- Do not build a generic form framework for a small number of forms.
- Do not add a form library unless the actual form complexity justifies it and approval is given.
- Never log passwords, tokens, or sensitive form values.

## 12. ShopVerse-specific frontend behavior

Follow the approved ShopVerse backend API and product model.

- Product catalogue and product detail pages must use backend product data, not permanent hard-coded demo arrays.
- Product variants are size and color. A selected size/color combination must be included when adding a product to the cart.
- Cart lines are distinct by product, size, and color. Do not merge different variants in the frontend.
- Stock is shared across variants for a product. Do not assume each size/color has independent stock.
- Show the cart values returned or calculated from current backend data; do not treat browser storage as the permanent cart database.
- Checkout is simulated. Do not integrate a real payment gateway or collect payment details.
- Order status and order history must reflect backend responses.
- Admin-only UI should follow the authenticated user's role, but backend authorization remains the actual security boundary.
- Do not add wishlist, reviews, coupons, real payments, analytics, or other unapproved features.

## 13. Styling and responsive UI

- Follow the approved ShopVerse design and existing Tailwind setup.
- Use the styling system already configured. Do not add another CSS framework.
- Prefer readable Tailwind class groups and existing project conventions.
- Avoid creating a large custom design system for a small application.
- Extract repeated styling only when it improves consistency and readability.
- Build mobile-friendly layouts and test narrow and wide screens.
- Use semantic HTML and accessible labels.
- Ensure buttons, links, inputs, focus states, and error messages are usable with a keyboard.
- Add meaningful `alt` text to informative images. Use empty alt text for purely decorative images.
- Do not use emoji as a replacement for real interface icons unless the design explicitly calls for emoji.
- Do not add animations or visual effects that are not part of the approved design.

## 14. Loading, empty, and error states

Every data-driven screen should consider these states where relevant:

1. Loading — data is being requested.
2. Success — data is available and displayed.
3. Empty — the request succeeded but there is no data.
4. Error — the request failed.

- Do not leave a blank page while data loads.
- Do not show an empty-cart message before the initial cart request has completed.
- Do not display fake products or fake orders when the API fails.
- Keep messages short and understandable.
- Show success feedback after important actions where useful, without adding a notification library unnecessarily.

## 15. Security and browser storage

- Never put secrets, database credentials, JWT secrets, or private API keys in frontend code or Vite environment variables.
- Treat all browser input and API response data as untrusted.
- Do not use `dangerouslySetInnerHTML` unless there is a reviewed, unavoidable requirement and safe sanitization.
- Do not store authentication tokens in `localStorage` or `sessionStorage`. ShopVerse authentication uses an HTTP-only cookie.
- Use local storage only for non-sensitive preferences or explicitly approved client-only data, not as the source of truth for authenticated cart/orders.
- Do not rely on hiding an admin button or route as authorization. The backend must enforce access.

## 16. Performance without premature optimization

- Start with readable code and normal React rendering.
- Do not add memoization, lazy loading, virtualization, complex caching, or performance libraries without a real need.
- Avoid rendering huge lists unnecessarily; use the backend pagination already provided for the product catalogue.
- Use appropriately sized images and avoid loading the full original image when a smaller asset is available.
- Avoid unnecessary effects and repeated API calls.
- Fix measured or obvious bottlenecks; do not optimize imaginary problems.

## 17. Error handling and debugging

- Use `try/catch` for asynchronous operations when the component or API function needs to handle failures.
- Display useful messages to users; keep technical details in development logs only when needed.
- Do not leave `console.log` debugging statements in completed code.
- Do not use empty `catch` blocks.
- Do not suppress lint rules to hide problems. Fix the underlying issue or explain why a narrowly scoped exception is necessary.
- When a bug occurs, trace the data flow and fix the cause rather than adding extra state or workaround code.

## 18. Implementation workflow

For each small implementation stage:

1. Read the relevant existing frontend files and the approved implementation plan.
2. Understand the requirement and the backend endpoint/response involved, if any.
3. Inspect the existing dependencies and code conventions before creating files or installing anything.
4. Implement only the requested stage. Do not jump ahead or add extra features.
5. Keep components, state, props, and API calls as simple as possible.
6. Remove unused code and temporary debugging artifacts.
7. Run the available lint, build, and type checks.
8. Manually verify the relevant user flow when possible.
9. Report the files changed, what was implemented, commands/checks run, results, and anything not verified.
10. Stop and wait for review before starting the next stage.

Do not claim that something works merely because the code compiles. Clearly distinguish static checks, mocked tests, and real browser/backend integration tests.

## 19. Before declaring a stage complete

Check all of the following:

- [ ] The implementation matches the approved requirement and design.
- [ ] The code uses the existing project stack and dependencies where possible.
- [ ] No unnecessary abstractions, libraries, or features were introduced.
- [ ] No unused imports, variables, functions, props, components, or files remain.
- [ ] State is kept at the simplest appropriate level.
- [ ] Effects are necessary and have correct dependencies/cleanup.
- [ ] API requests use the shared Axios configuration and cookie credentials.
- [ ] Loading, empty, success, and error states are handled where relevant.
- [ ] Forms and interactive elements are usable and accessible.
- [ ] Responsive behavior has been checked at relevant screen sizes.
- [ ] Lint/build/type checks pass, or failures are clearly reported.
- [ ] No secrets or sensitive tokens are exposed in frontend code.
- [ ] The stage report accurately states what was and was not tested.

## 20. Explicitly avoid these patterns unless a real requirement justifies them

- Redux or another global state library for this small application's approved state needs.
- React Query/SWR or another data-fetching library when simple Axios calls are sufficient.
- Formik, React Hook Form, or a schema library for straightforward forms.
- A custom hook for every component or every `useState` call.
- A service layer, repository layer, adapter layer, or factory layer between a component and a simple API function without a concrete need.
- Generic components with many configuration props and display modes.
- Excessive prop drilling fixes using global context for state that is only shared locally.
- `useMemo` and `useCallback` everywhere.
- `useEffect` for values that can be derived during render.
- Duplicating backend data in local storage as a second source of truth.
- Overly nested folders and one-file-per-function structures.
- Large components that combine unrelated pages or responsibilities.
- One-line compressed code that is hard to debug.
- Premature optimization and speculative future-proofing.

These are not forbidden technologies in every React application. They are simply not the default for ShopVerse. Use them only when a concrete requirement makes the simpler approach insufficient, and explain the reason before introducing them.

## 21. Learning reference

The developer's React practice repository is:

https://github.com/Yahyagitt/React

Its visible project progression includes:

- Basic React and Vite setup
- Props and Tailwind
- Counter and background changer
- Password generator and currency converter
- React Router
- Mini Context API example
- Theme switcher
- Todo app with Context and local storage
- A custom React-under-the-hood experiment

Use this repository as a reference for the developer's learning background and familiar React concepts. Do not copy old practice-project code blindly into ShopVerse. Inspect the actual source files before recommending that a particular implementation be reused. Prefer standard, current React practices while keeping the code beginner-readable.

---

## Final rule

**Build only what is needed, with the simplest clear React code that works. Use a feature or abstraction only when the application has a real need for it. Keep the codebase free of unused things.**
