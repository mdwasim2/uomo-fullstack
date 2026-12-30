# Report of the overhaul

31 December 2026, branch `platform-overhaul`. Nothing was pushed or deployed, and nothing ran against the live database, Cloudinary account or API.

## Before you release

1. **Replace the credentials in `uomo-backend/.env.example`.** Your uncommitted change to that file contains what look like live MongoDB and Cloudinary credentials. The file is tracked by git, so committing it would publish them. It was left as it is and is in none of these commits.
2. **Check stock levels.** Stock is now enforced; products with 0 in stock show as sold out.
3. **Set a real `JWT_SECRET`.** The API does not start in production without one. Everyone has to sign in again.
4. **Write your policies.** Privacy, terms, shipping and returns have templates to fill in under Website, Pages. Nothing was made up for you.

The full list is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md#release).

## Completed

**Storefront**: homepage from the CMS, search, filters that can be shared by link, product pages with variants and zoom, quick add, wishlist, cart, coupons, guest checkout, order confirmation, tracking, account with orders, cancellation, returns, addresses and password, reviews, journal, collections, lookbook, store finder, contact, FAQ, and any page written in the dashboard.

**Dashboard**: replaced completely. Overview and reports, orders, payments, returns, products with variants and CSV import and export, categories, brands, inventory, customers, merchants, reviews, messages, coupons, subscribers, staff roles, activity log, calendar, settings.

**Website editor**: homepage sections with drag and drop, visibility, drafts and a live preview; pages with SEO settings; menus, footer, colors, fonts, logo, layouts; FAQ, journal, collections, stores, partners and a media library.

**API**: server-side pricing, stock in transactions, permissions, validation, rate limits, security headers, activity log, SSLCommerz with verification.

**SEO**: metadata for each page, canonical links, sitemap, robots, structured data.

## New models and endpoints

Models: ActivityLog, Coupon, Faq, Media, Notification, Page, ReturnRequest, Role, SiteContent, StockMovement. Changed: Category, ContactMessage, DeliveryCharge, Order, Product, Review, User, Variant.

Prefixes: `/analytics`, `/cms`, `/coupons`, `/customers`, `/inventory`, `/media`, `/notifications`, `/returns`, `/search`, `/staff`, `/wishlist`, and new endpoints in most others. See [docs/API.md](docs/API.md).

Changed files: `git diff --stat main...platform-overhaul`.

## Checks

| Check | Result |
| --- | --- |
| API lint and tests | Clean, 64 of 64 pass |
| Storefront lint and production build | Clean, builds |
| Dashboard lint, types and production build | 0 errors, 11 warnings about hot reload only; builds |
| Browser journeys: guest order, coupon, tracking, registration, account, return, cancellation, review, wishlist, password, homepage preview, CMS change reaching the shop | 22 of 22 pass |
| Storefront pages at 390, 768 and 1440 px wide, account pages at 390 and 1366 | No sideways overflow, no script errors, no automated WCAG A/AA findings |
| 46 alternative layouts at 390 and 1440 px | The same |
| Dashboard at 1440 px | One finding, in the calendar library's arrow icons |
| Keyboard use of menu, search, filter and quick add | Focus stays inside, Escape closes and returns it |

Automated accessibility checks find only part of the possible problems. No one has tried the site with a screen reader.

## Not tested

- **Live services**: real SSLCommerz payments (tests use a stand-in for the gateway), uploads to Cloudinary, sending email.
- **Your live data**: try the new API on a copy of it first.
- **Speed under real conditions**, and browsers other than Chrome.

## Remaining issues

- **Backend packages**: known vulnerabilities remain in `mongoose` 7 (critical, through the MongoDB driver) and `cloudinary` 1 (high). They are fixed only in new major versions, which should be tried with your live services. `jsonwebtoken` was upgraded, and both frontends report none.
- **Refunds are recorded, not sent.** Pay the customer back in your bank or the SSLCommerz panel.
- **Customers get one order email**, when the order is received, and only once `SMTP_*` is set. Later steps, such as shipping, are shown in the account and in order tracking but not emailed.
- **The shop filters in the browser** and loads up to 1000 products. A larger catalog needs filtering in the API.
- **The skill `hallmark` was not installed**, so it was not used. `unslop` and `dataviz` were.

## Blocked

Deploying, rotating credentials, connecting payment and email, and writing the store's policies need you.
