# ApnaCart Design System

Source note: Stitch MCP was not exposed in this session. This file is a locally authored, Stitch-ready specification for the requested Home/Storefront, Catalog, Product Detail, Cart, and Checkout screens.

## Screens

- Home/Storefront: editorial hero, trust strip, featured categories, curated product grid, clear path to catalog.
- Catalog: search-first toolbar, category and artist filters, sort control, responsive product grid, skeleton/empty/error states.
- Product Detail: gallery-led layout, variant selection, quantity stepper, stock and price hierarchy, add-to-cart feedback.
- Cart: line-item ledger, quantity controls, sticky order summary, clear removal and checkout actions.
- Checkout: compact order review, trusted summary, explicit order placement, no changes to order payload.

## Color Tokens

```css
--color-brand-50: #eff6ff;
--color-brand-100: #dbeafe;
--color-brand-500: #3b82f6;
--color-brand-600: #2563eb;
--color-brand-700: #1d4ed8;
--color-brand-800: #1e40af;
--color-ink-950: #0b0b0d;
--color-ink-900: #101014;
--color-ink-700: #3f3f46;
--color-ink-500: #71717a;
--color-ink-300: #d4d4d8;
--color-ink-100: #f4f4f5;
--color-surface: #ffffff;
--color-canvas: #f8f8f7;
--color-success: #15803d;
--color-warning: #b45309;
--color-danger: #b91c1c;
```

Primary text uses `#101014` or darker on light surfaces. Brand blue is reserved for actions, links, focus rings, and selected states. Semantic badges use tinted backgrounds with at least 4.5:1 text contrast.

## Typography

```css
--font-sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
--text-display: 3rem;
--text-h1: 2.25rem;
--text-h2: 1.5rem;
--text-h3: 1.125rem;
--text-body: 0.9375rem;
--text-label: 0.75rem;
```

- Display and headings: tight tracking, strong weight, sentence case.
- Body: neutral-700, relaxed leading, no excessive uppercase.
- Labels: uppercase only for meta information, never for long copy.
- Prices, quantities, discounts, and totals: `tabular-nums`.

## Spacing and Layout

```css
--space-1: 0.25rem;
--space-2: 0.5rem;
--space-3: 0.75rem;
--space-4: 1rem;
--space-6: 1.5rem;
--space-8: 2rem;
--space-12: 3rem;
--space-16: 4rem;
--page-max: 80rem;
```

- Page containers use `max-w-7xl` with `px-4 sm:px-6 lg:px-8`.
- Section rhythm uses 48px to 96px of vertical space on desktop.
- Product media uses `aspect-[3/4]` with object-cover and neutral framing.
- Sticky header and sticky order summaries use a consistent 80px top offset.

## Radius, Border, and Elevation

```css
--radius-sm: 0.375rem;
--radius-md: 0.625rem;
--radius-lg: 0.875rem;
--radius-xl: 1.125rem;
--radius-full: 999px;
--border-subtle: 1px solid #e7e7e9;
--shadow-card: 0 1px 2px rgba(16, 16, 20, 0.04);
--shadow-panel: 0 12px 32px rgba(16, 16, 20, 0.08);
```

Prefer 1px borders and soft elevation over heavy shadows. Large surfaces use `rounded-xl`; controls use `rounded-md`; pills and badges use full radius.

## Motion

- Standard transition: 180ms cubic-bezier(0.2, 0, 0, 1).
- Micro-interactions: hover, focus, drawer, modal, filter, and add-to-cart feedback.
- Always respect `prefers-reduced-motion: reduce`.

## Components

- Button: primary, secondary, ghost, danger; consistent 44px minimum height.
- IconButton: square, labelled, focus-visible ring.
- Badge: neutral, brand, success, warning, danger, and stock variants.
- Alert: icon, title, message, optional dismiss.
- Skeleton: shimmering neutral blocks matching final layout.
- EmptyState: icon, title, explanatory copy, optional action.
- PageHeader: eyebrow, title, description, optional action.
- SearchField: icon, input, clear action.
- QuantityStepper: minus/value/plus with disabled bounds.
- ProductCard: fixed media ratio, category badge, artist meta, tabular price.
- ProductImage: neutral fallback when media is missing or broken.
- OrderSummary: ledger rows with tabular numbers and sticky placement.
- Pagination: previous/next with clear disabled states.

## Accessibility

- All interactive elements expose accessible names.
- Focus rings are visible on every control.
- Text contrast meets 4.5:1; large text meets 3:1.
- Touch targets are at least 44px.
- Loading, error, empty, and success states are announced with `role="status"` or `role="alert"`.
- Motion is reduced when the user requests it.
