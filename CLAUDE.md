# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

Uomo is an eCommerce platform made of three independent apps. It is not an npm workspace: each app has its own `package.json` and lockfile, so run `npm` inside the app's folder.

- `uomo-backend/`: Express 4 + Mongoose REST API (CommonJS JavaScript), port 5000, everything under `/api`
- `uomo-final/`: customer storefront, Next.js 16 App Router + React 19 (JavaScript), port 3000
- `uomo-dashboard/`: admin/merchant panel, Vite + React 19 + TypeScript

## Commands

| App | Dev | Build | Lint |
| --- | --- | --- | --- |
| `uomo-backend` | `npm run dev` (nodemon) | none; `npm start` runs it | `npm run lint` |
| `uomo-final` | `npm run dev` | `npm run build`, then `npm start` | `npm run lint` |
| `uomo-dashboard` | `npm run dev` | `npm run build` (type-checks with `tsc -b` first) | `npm run lint` |

There is no test runner or test script in any of the apps.

The backend's CORS list (`src/app.js`) allows `localhost:3000`, `localhost:5174`, the Vercel storefront and `FRONTEND_URL`. Vite's default port, 5173, is not in it, so run the dashboard with `npm run dev -- --port 5174` unless `FRONTEND_URL` covers it.

## Environment variables

The READMEs and `.env.example` are out of date here; these are the names the code reads.

- Backend: `MONGO_URI` (required), `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (not `JWT_SECRET`; if unset they silently fall back to hardcoded strings), `CLOUDINARY_*`, `FRONTEND_URL`, `STRIPE_SECRET_KEY`, `SSLCOMMERZ_*`, `CURRENCY`, `INSIDE_DHAKA_CHARGE`, `OUTSIDE_DHAKA_CHARGE`, `STOREFRONT_URL` (base of password reset links), `MAIL_FROM` with `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` (without them reset links are only logged in development, and the endpoint returns 503 otherwise), `SSL_ENABLED` with `SSL_KEY_PATH`/`SSL_CERT_PATH`
- Storefront: `NEXT_PUBLIC_BACKEND_API_URL` (includes `/api`; not `NEXT_PUBLIC_API_URL`), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BACKEND_TIMEOUT_MS`, `NEXT_PUBLIC_FIREBASE_*`, `NEXT_PUBLIC_LAUNCH_DATE` (optional countdown on `/coming-soon`)
- Dashboard: `VITE_API_BASE_URL` (includes `/api`)

Both frontends default to `http://localhost:5000/api`.

## Backend

Each feature is a folder in `src/` with `routes/`, `controllers/` and `services/`. Models are shared in `src/models/`, and routers are mounted in `src/routes/index.js`, which is the accurate list of API prefixes (the README's is not; for example, uploads are at `/api/uploads`).

- **Controllers** are wrapped in `express-async-handler`. They parse the query/body, set `res.status(...)` and then throw. **Services** own Mongoose and Cloudinary work.
- **Errors**: `errorHandler` uses `err.statusCode`, then a status already set on `res`, then 500. A plain `throw new Error()` in a service therefore returns 500, even for cases like invalid credentials; use `utils/httpError.js` when throwing from a service.
- **Responses** are raw documents, and lists are typically `{ items, total, page, limit }`. The `buildApiResponse` envelope in `utils/apiUtils.js` is unused.
- **Images**: multer keeps uploads in memory, controllers put the files on `req.body`, and services pass them to `uploadImage` in `utils/cloudinary.js`, which also accepts existing Cloudinary URLs. Services delete replaced images from Cloudinary.
- **Roles** are `user`, `merchant` and `admin`. Middleware in `authMiddleware.js`: `protect`, `admin`, `merchant` and `merchantOrAdmin` (both require an approved merchant), and `optionalProtect` (used for guest checkout).
- **Products**: variants are a separate `Variant` collection referenced by ID, so the `variants.size` and `variants.color` filters in `getAllProducts` cannot match. On create, `brand` is sent as a brand ID, must be approved, and is stored as the brand's name.
- **Reviews** are a separate `Review` collection, one per user and product; posting again updates it. `isVerifiedPurchase` is set from the user's orders.
- **Order tracking** (`POST /api/orders/track`) is unauthenticated and matches the order ID, or its last 8 characters, with the billing email. Keep addresses and contact details out of its response.
- **Orders and payments**: the storefront checks out through `POST /api/orders`. The Stripe and SSLCommerz endpoints in `src/payments` are not called by the storefront, and the SSLCommerz callback URLs have no matching routes.

## Authentication across apps

Login returns the tokens in the JSON body and also sets httpOnly cookies (access 15 minutes, refresh 7 days).

- `protect` reads the cookie **before** the `Authorization` header. Cookies are shared across localhost ports, so signing in to the dashboard also changes who the storefront's requests run as.
- `/auth/refresh` reads only the cookie, never the body or header. The cookies are `sameSite: "strict"`, so refresh does not work when frontend and API are on different sites.
- The storefront keeps tokens in the persisted Zustand store `uomo-auth` (localStorage); the dashboard keeps them in sessionStorage through `utils/tokenStorage.ts`. Each has its own axios interceptor that refreshes on 401.
- The storefront's interceptor writes refreshed tokens straight to localStorage, so the in-memory auth store keeps the old ones until reload.

## Storefront (`uomo-final`)

The app was migrated from Vite + React Router, and the later half of its README still describes that version.

- **Routing**: `next.config.mjs` aliases `react-router-dom` to `src/lib/router-compat.jsx`, which implements `Link`, `NavLink`, `useNavigate`, `useLocation` and `useParams` on Next navigation. The alias is webpack-only, which is why the scripts pass `--webpack`. `Outlet` renders nothing; use Next layouts.
- **Pages** in `src/app/**/page.jsx` are thin and render components from `src/component/` (feature UI) or `src/views/`. shadcn primitives live in `src/components/ui`. Metadata goes in each route's `layout.jsx`.
- **Next 16 params**: `params` is a Promise in pages, layouts and `generateMetadata`, so await it.
- **Layout variants** (`/home/2-22`, `/shop/1-11`, `/product-layouts/1-11`, `/blog/1-3`, listed at `/layouts`) are defined as data in `src/helper/layoutVariants.js` and drawn by shared renderers: `component/homeVariants/`, `views/ShopVariantView.jsx`, `ProductGallery.jsx` with `Top.jsx`, and `BlogVariant.jsx`. Add an entry there instead of a new page. They are `noindex`. Real product pages use product layout 1.
- **Data** has two paths. `src/api/serverFetch.js` is for server components (`fetch` with ISR, returns empty results on failure); the home page uses it. `src/api/apiInstans.js`, wrapped by React Query hooks in `src/coustomHook/`, is for the client. Each has its own copy of the product normalizer (`_id` to `id`, `name` to `title`, first image to `thumbnail`), so change both together.
- In `src/api/axios.js`, `backendInstance` is the real API. `instance` points at dummyjson.com and is left over from the prototype.
- **Shop filtering is client-side**: up to 1000 products are fetched, then `useFilteredProducts` applies search, filters and sorting from one small Zustand store per filter in `src/store/`.
- **Cart**: `cartSlice.js` is local-only for guests. When logged in it updates optimistically, then syncs with `/api/cart`. Line IDs are `productId` or `productId-variantId`.
- **Styling**: Tailwind 4, configured in `src/index.css` through `@theme` (no Tailwind config file), including the custom colors and `texts_*` typography classes.

Existing misspelled names (`coustomHook`, `apiInstans`, `allProuct`, and the routes `order-recived` and `shoping-and-checkout`) are used throughout imports and URLs, so match them.

## Dashboard (`uomo-dashboard`)

- Routes are declared in `src/App.tsx` with `react-router` v7. `ProtectedRoute` admits admins and approved merchants only; it does not restrict individual pages by role, so pages handle that themselves.
- Resource management screens are in `src/pages/Tables/`. Calls go through the per-resource objects in `src/utils/apiClient.ts` (`productsApi`, `ordersApi` and so on), built on the axios instance in `src/utils/api.ts`. Send images as `FormData`.
- Some client methods have no backend route, such as `authApi.updateUser`, `authApi.deleteUser` and `ordersApi.delete`. Check the backend router before using one.
- The charts, UI elements, forms and blank pages are template demos, not product features.
- SVGs are imported as components with `ReactComponent` through `vite-plugin-svgr` and exported from `src/icons/index.ts`.
