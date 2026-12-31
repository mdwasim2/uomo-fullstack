# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

Uomo is an eCommerce platform made of three independent apps. It is not an npm workspace: each app has its own `package.json` and lockfile, so run `npm` inside the app's folder.

- `uomo-backend/`: Express 4 + Mongoose REST API (CommonJS JavaScript), port 5000, everything under `/api`
- `uomo-final/`: customer storefront, Next.js 16 App Router + React 19 (JavaScript), port 3000
- `uomo-dashboard/`: dashboard for admins, staff and merchants, Vite + React 19 + TypeScript, port 5174

## Commands

| App | Dev | Build | Lint |
| --- | --- | --- | --- |
| `uomo-backend` | `npm run dev` (nodemon) | none; `npm start` runs it | `npm run lint` |
| `uomo-final` | `npm run dev` | `npm run build`, then `npm start` | `npm run lint` |
| `uomo-dashboard` | `npm run dev` | `npm run build` (type-checks with `tsc -b` first) | `npm run lint` |

Only the backend has tests (`test/api.test.js` and `test/cms.test.js`; each uses its own database, so they can run at the same time): `TEST_MONGO_URI="mongodb://127.0.0.1:27017/?directConnection=true" npm test`. They create and drop their own database on a local replica set. `npm run seed:dev` empties the database in `MONGO_URI` and fills it with demo data; it refuses hosts other than this computer. Reseeding changes product ids, so rebuild a running production build of the storefront afterwards.

`npm run migrate` prints what it would change in the database in `MONGO_URI`; `npm run migrate -- --apply` writes a backup and does it.

**The `.env` files on this machine point at live services.** Override `MONGO_URI` and `UPLOAD_DRIVER=local` in the shell before running the backend, and `NEXT_PUBLIC_BACKEND_API_URL` / `VITE_API_BASE_URL` for the frontends.

## Environment variables

`docs/ENVIRONMENT.md` lists the names the code reads. The `.env.example` files are out of date. Both frontends default to `http://localhost:5000/api`.

## Backend

Each feature is a folder in `src/` with `routes/`, `controllers/` and `services/` (small ones keep handlers in the routes file). Models are shared in `src/models/`. `src/routes/index.js` lists the prefixes and `docs/API.md` the endpoints.

- **Errors**: throw `httpError(status, message)` from `utils/httpError.js`. A plain `Error` returns 500. Validate bodies with `validate(zodSchema)`.
- **Responses** are raw documents; lists are `{ items, total, page, limit }`. Use `parseListOptions` for paging.
- **Roles** are `user`, `merchant`, `staff` and `admin`. Use `can("permission")` from the list in `utils/permissions.js`, or `canOrMerchant` where merchants manage their own records, which services must then filter by owner. `content.publish` is needed for anything that goes live: use `guardPublish(Model)` on routes that write it. Roles saved before `version: 2` are expanded by `rolePermissions`.
- **Orders**: the server prices every order in `orders/services/pricingService.js`. `POST /orders/quote` returns the amounts and `POST /orders` refuses a different `total`. Stock changes run in transactions and are recorded as stock movements; do not set `stock` directly.
- **Website content**: one `SiteContent` document per group of settings, with schemas in `src/cms/`. The homepage is a list of sections with a draft and a published version. A published `Page` keeps its unpublished edits in `draft`. Pages the storefront draws itself (`cms/builtInPages.js`) get a `Page` with `kind: "builtin"` once someone edits them. HTML is cleaned with `cleanHtml` when saved, which is why the storefront can render it.
- **Images** go through `utils/cloudinary.js`. Images in the media library are kept when a record stops using them. Their descriptions reach the storefront as `alts` (`{ url: text }`).
- **Email and phone are unique when present**: unset them instead of storing `""`.
- **Order tracking** is public. Keep addresses and contact details out of its response.
- **Products**: variants are a separate `Variant` collection. `brand` is sent as a brand id and stored as its name.

## Authentication across apps

Login returns the tokens in the body and sets httpOnly cookies (access 15 minutes, refresh 7 days). `protect` reads the `Authorization` header before the cookie. `/auth/refresh` takes the token from the body, then the cookie. Changing a password ends every other session.

The storefront keeps its session in the persisted Zustand store `uomo-auth`, and the dashboard in sessionStorage, or localStorage with "Keep me signed in". Each has an axios interceptor that refreshes on 401. In the storefront, use `startSession` and `endSession` from `lib/session.js`, which also sync the cart and wishlist.

## Storefront (`uomo-final`)

- **Routing**: `next.config.mjs` aliases `react-router-dom` to `src/lib/router-compat.jsx` (`Link`, `useNavigate`, `useLocation` only). The alias is webpack-only, which is why the scripts pass `--webpack`.
- **Pages** in `src/app/**/page.jsx` fetch data and render components from `src/component/` or `src/views/`. Metadata goes in the page, through `pageMetadata` or `builtInMetadata` in `lib/pageMetadata.js`; the root layout adds the store's name to titles.
- **`app/[slug]`** serves pages written in the dashboard. A new top-level route must also be added to `RESERVED` in the backend's `cms/services/pageService.js`.
- **Next 16 params**: `params` is a Promise in pages, layouts and `generateMetadata`, so await it.
- **Layout variants** (`/home/2-22`, `/shop/1-11`, `/product-layouts/1-11`, `/blog/1-3`, listed at `/layouts`) are defined as data in `src/helper/layoutVariants.js` and drawn by shared renderers: `component/homeVariants/`, `views/ShopVariantView.jsx`, `ProductGallery.jsx` with `Top.jsx`, and `BlogVariant.jsx`. Add an entry there instead of a new page. They are `noindex`. Real product pages use product layout 1.
- **Homepage**: `component/layouts/home/HomeSections.jsx` draws the sections from `/cms/home`. A new section type needs a component there, a schema in the backend and an entry in the dashboard's `pages/website/sections.ts`. `/preview/home` and `/preview/page` (`views/Preview.jsx`) draw unsaved content sent by the dashboard with `postMessage`.
- **Settings** (store, menus, checkout, delivery) come from `useSettings()` in client components and `fetchSettings()` on the server.
- **Data**: `src/api/serverFetch.js` is for server components (cached for 30 seconds, empty results on failure) and `src/api/apiInstans.js` for the browser. Both use `normalizeProduct` from `lib/product.js` (`_id` to `id`, `name` to `title`, first image to `thumbnail`).
- **Categories** live at `/category/[slug]`; build links with `categoryPath`. `/shop?category=X` still works and points search engines there.
- **Tracking** (`component/common/Tracking.jsx`) loads only after consent, kept in `store/consent.js`.
- **Shop filtering is client-side**, on up to 1000 products. The URL holds the filters; `useShopFilters` reads and changes them.
- **Cart**: local for guests, saved to `/api/cart` when signed in. Line ids are `productId` or `productId-variantId`. Amounts at checkout come from `useQuote`.
- **Styling**: Tailwind 4, configured in `src/index.css` through `@theme`, with `texts_*` and `head_*` type classes and the `btn` and `field` styles. Icons are `react-icons/fi`. The header is in the page flow, so pages need no top offset.
- **Shared parts** in `component/common/`: `Sheet` for every dialog and drawer, `Field` for inputs, `EmptyState`, `Product`, `Images`.

Existing misspelled names (`coustomHook`, `apiInstans`, `allProuct`, and the routes `order-recived` and `shoping-and-checkout`) are used throughout imports and URLs, so match them.

## Dashboard (`uomo-dashboard`)

- Screens are listed in `PAGES` in `src/App.tsx`, and the menu with the permission each entry needs in `src/layout/nav`. The API checks every request again.
- `src/pages/website/` is the website editor; `sections.ts` describes the fields of each section, and `SectionsEditor.tsx` edits them for the homepage and for pages.
- `src/lib/api.ts` holds the axios instance and tokens. Most list screens are a `CrudPage` or a `DataTable`; build forms with `Fields` and dialogs with `Dialog`. Reuse `components/ui.tsx` before adding styles.
- Colors are neutral with one red accent.
