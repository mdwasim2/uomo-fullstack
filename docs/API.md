# API

Everything is under `/api`. `src/routes/index.js` in the backend lists the prefixes.

- **Lists** return `{ items, total, page, limit }` and take `page` and `limit`.
- **Errors** return `{ message, errors: [{ field, message }] }` with a matching status.
- **Sign-in**: send `Authorization: Bearer <accessToken>`. The API also sets httpOnly cookies, and the header wins. Access tokens last 15 minutes, refresh tokens 7 days.
- **Permissions** are listed in `src/utils/permissions.js`. Admins hold all of them; staff hold those of their role. "Dashboard" below means any admin, staff member or approved merchant.
- Images are sent as `multipart/form-data`.

## Storefront

| Endpoint | Access | Purpose |
| --- | --- | --- |
| `POST /auth/register`, `/auth/login` | public | `{ name, email or phone, password }`, `{ identifier, password }`. Returns the user and tokens |
| `POST /auth/refresh`, `/auth/logout` | public | `{ refreshToken }`, or the cookie |
| `POST /auth/forgot-password`, `/auth/reset-password/:token` | public | Reset by email |
| `GET /auth/me`, `PUT /auth/me`, `PUT /auth/me/password` | signed in | Profile, saved addresses, password |
| `GET /products`, `/products/slug/:slug`, `/products/latest`, `/products/top-selling` | public | Published products |
| `GET /categories`, `/subcategories`, `/collection-sections`, `/journals`, `/journals/slug/:slug` | public | Catalog and journal |
| `GET /branches/store-locator`, `/partner-companies` | public | Stores and partners |
| `GET /reviews/product/:id`, `/reviews/recent` | public | Reviews that are not hidden |
| `POST /reviews/product/:id` | signed in | One review per product; posting again updates it |
| `GET, POST, DELETE /cart`, `PUT, DELETE /cart/:productId` | signed in | Saved cart |
| `GET /cart/incomplete?customer&search` | `orders.view` | Carts of signed-in customers that have not become an order. Each one is also a notification until then |
| `GET, POST /wishlist`, `DELETE /wishlist/:productId` | signed in | Wishlist |
| `POST /orders/quote` | public | `{ items: [{ product, variantId, quantity }], couponCode, district, email }`. Prices, discount and delivery, worked out on the server |
| `POST /orders` | public, if guests may order | The quote's fields with addresses, `paymentMethod` and the `total` the customer saw. 409 if a price or stock changed |
| `GET /orders?mine=true`, `/orders/:id` | signed in | Own orders |
| `POST /orders/:id/cancel` | signed in | Only before preparation starts and before payment |
| `POST /orders/track` | public | `{ orderId, email }`. Never returns addresses or contact details |
| `GET /returns/mine`, `POST /returns` | signed in | Returns of delivered orders, within the return window |
| `POST /payments/sslcommerz/checkout` | public | `{ orderId, phone }`. Returns `gatewayUrl` |
| `POST /contact`, `/newsletter/subscribe` | public | Forms, rate limited |
| `GET /cms/settings`, `/cms/home`, `/cms/pages`, `/cms/pages/slug/:slug`, `/cms/faqs` | public | Published website content. The slug of a page the storefront draws itself, such as `contact`, answers with what the dashboard changed on it. Home and pages include `alts`: image descriptions by address |
| `GET /categories/slug/:slug` | public | One category that is shown |
| `POST /analytics/vitals` | public | Loading times of one visit, without anything about the visitor. Rate limited |

## Dashboard

| Endpoint | Permission | Purpose |
| --- | --- | --- |
| `/analytics/report`, `/analytics/tasks` | `reports.view`, dashboard | Sales reports and things to do |
| `GET /analytics/vitals?days&device` | `reports.view` | Loading times of real visits, 75th percentile, by kind of page |
| `GET /analytics/website` | dashboard | Pages, categories, media, recent changes and activity. Parts the person may not open are `null` |
| `GET /orders`, `/orders/export`, `/orders/:id` | `orders.view` | List, CSV, detail |
| `PUT /orders/:id`, `/orders/bulk`, `POST /orders/:id/notes`, `/orders/:id/refunds` | `orders.manage` | Status, courier, notes, refunds recorded by hand |
| `GET /payments`, `GET /returns`, `PUT /returns/:id` | `orders.view`, `orders.manage` | Payments and returns |
| `/products/admin…`, `POST, PUT, DELETE /products` | `products.manage` or merchant | Products, variants, bulk edits, CSV import and export. Merchants only see their own |
| `/categories`, `/subcategories` (writes) | `categories.manage` | Including order, address, description and SEO |
| `/brands` (writes) | `products.manage` | Including approval |
| `/inventory`, `/inventory/adjust`, `/inventory/movements` | `inventory.manage` | Stock and its history |
| `/customers`, `/customers/export`, `/auth/merchants…`, `/auth/users/:id/toggle-active` | `customers.view`, `customers.manage` | Customers and merchants |
| `GET /reviews`, `PUT, DELETE /reviews/:id` | `reviews.manage` | Moderate, answer, feature |
| `GET /contact`, `PUT, DELETE /contact/:id` | `messages.manage` | Messages |
| `/coupons`, `/newsletter`, `/newsletter/export` | `marketing.manage` | Coupons and subscribers |
| `/cms/admin/home`, `…/draft`, `…/publish`, `…/preview` | `home.manage`; publishing also needs `content.publish` | Homepage editor |
| `/cms/admin/pages…` | `pages.manage`; anything live also needs `content.publish` | Pages with drafts, sections and SEO, and the built-in pages |
| `GET /cms/admin/seo`, `PUT /cms/admin/seo/:type/:id` | `seo.manage` | Titles and descriptions of every page, with what to improve |
| `/cms/admin/faqs`, `/journals`, `/collection-sections`, `/branches/admin`, `/partner-companies` | `content.manage` | Website content |
| `GET, PUT /cms/admin/settings` | depends on the group | Store, menus, appearance, SEO, checkout, delivery |
| `GET, POST /media`, `GET /media/folders`, `/media/:id/usage` | dashboard | Search, filter and upload images and PDFs. Shows where a file is used |
| `PUT /media/:id`, `/media/move`, `POST /media/:id/replace`, `DELETE /media/:id` | `media.manage` | Describe, rename, move, replace everywhere, delete. A file in use cannot be deleted |
| `/staff…`, `/staff/roles…`, `POST /staff/:id/password-reset`, `/staff/:id/sign-out` | `staff.manage` | Staff and roles. Nobody can give access they do not have |
| `GET /staff/activity?user&area&from&to` | `activity.view` | Activity log |
| `/events`, `/notifications`, `/search`, `/sales-targets` | dashboard | Calendar, notifications, search, targets |

`/banners`, `/spring-collections`, `/limited-editions` and `/delivery-charge` come from the earlier version and still work.

`GET /health` answers 200 when the database is connected.
