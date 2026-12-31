# Implementation plan

The order the overhaul followed. Each step was finished, tested and committed before the next.

| Step | Contents | State |
| --- | --- | --- |
| 1. API safety | Order pricing, stock, sessions, permissions, validation, errors | Done |
| 2. API features | CMS, media, coupons, returns, inventory, staff, reports, notifications | Done |
| 3. Tests and demo data | API tests on a throwaway database, a seed that only runs locally | Done |
| 4. Dashboard | New design, all store modules, website editor with live preview | Done |
| 5. Storefront | Content from the CMS, shop, cart, checkout, account, SEO | Done |
| 6. Checks | Lint, types, builds, API tests, browser journeys, accessibility, phone, tablet and desktop widths | Done |
| 7. Documentation | README, API, environment, audit, report | Done |
| 8. Release | Needs the owner: see below | Waiting |

## Release

Nothing has been deployed, pushed, or run against the live database.

1. Back up the live database.
2. Replace the credentials that appear in the uncommitted change to `uomo-backend/.env.example`, and put placeholders there.
3. Set the variables in [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md), above all a real `JWT_SECRET`, `STOREFRONT_URL`, `DASHBOARD_URL` and `NEXT_PUBLIC_SITE_URL`.
4. Try everything on a copy of the live database first. Run `npm run migrate` to see what it would change, then `npm run migrate -- --apply`. It writes a backup of the records it touches first.
5. **Check stock levels.** Stock used to be ignored and is now enforced, so a product with 0 in stock shows as sold out. Correct the numbers under Inventory, or turn off "Count stock" for a product.
6. Deploy the API first, then the storefront and the dashboard. Everyone has to sign in again.
7. In the dashboard, fill in the store's details, and write the privacy, terms, shipping and returns pages. Templates are provided; they contain questions to answer, not policies.
