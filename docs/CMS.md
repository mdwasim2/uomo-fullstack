# Website editor, roles, SEO and speed

What was found, what changed and how it was checked. Dates from 31 December 2026, branch `platform-overhaul`. Nothing was deployed, and nothing ran against the live database or services.

The dashboard is its own site: `http://localhost:5174` in development, sign-in at `/signin`. In production it is the address in `DASHBOARD_URL`.

## What the audit found

| Found | Now |
| --- | --- |
| One permission, `content.manage`, covered the whole website, and only admins could manage staff | 22 permissions, including a separate right to publish |
| Whoever could edit could also publish | Without `content.publish`, people can only save drafts and hidden records |
| Editing a published page changed it at once | Edits wait as a draft next to the published version, with a preview |
| Contact, FAQ, Journal and other built-in pages had fixed texts | Title, introduction, banner, extra sections and SEO from the dashboard |
| Categories had no address, description or image description | All three, with their own page at `/category/…` |
| Media was a flat list of images | Folders, PDFs, dimensions, descriptions, replace everywhere, deletion blocked while in use |
| Image descriptions were not used on the website | Used as alt text wherever the picture appears |
| No testimonials or counters | Two new section types |
| No overview of titles and descriptions, no tracking settings | "Search engines" screen; Google Analytics, Tag Manager and Meta pixel, after consent |
| No speed data from real visitors | "Speed" screen, from anonymous measurements |
| 3 packages with known vulnerabilities in the API, 2 of them critical | None reported by `npm audit --omit=dev` |

## Roles

A **Super admin** is an account with the role `admin`. It holds every permission and is not listed below. The others are starting points that can be edited or copied.

| Permission | Admin | Store manager | Content manager | Editor | Media manager | Order fulfilment | Customer support |
| --- | --- | --- | --- | --- | --- | --- | --- |
| View orders and payments (`orders.view`) | Yes | Yes |  |  |  | Yes | Yes |
| Update orders, payments and returns (`orders.manage`) | Yes | Yes |  |  |  | Yes |  |
| Create and edit products (`products.manage`) | Yes | Yes |  |  |  |  |  |
| Create, edit and order categories (`categories.manage`) | Yes | Yes | Yes |  |  |  |  |
| See and edit cost prices (`products.cost`) | Yes | Yes |  |  |  |  |  |
| Adjust stock (`inventory.manage`) | Yes | Yes |  |  |  | Yes |  |
| View customers (`customers.view`) | Yes | Yes |  |  |  |  | Yes |
| Block accounts and approve merchants (`customers.manage`) | Yes | Yes |  |  |  |  |  |
| Moderate and answer reviews (`reviews.manage`) | Yes | Yes |  |  |  |  | Yes |
| Read and answer contact messages (`messages.manage`) | Yes | Yes |  |  |  |  | Yes |
| Coupons and newsletter subscribers (`marketing.manage`) | Yes | Yes |  |  |  |  |  |
| Homepage (`home.manage`) | Yes | Yes | Yes | Yes |  |  |  |
| Pages (`pages.manage`) | Yes | Yes | Yes | Yes |  |  |  |
| Journal, FAQ, collections, partners and store locations (`content.manage`) | Yes | Yes | Yes | Yes |  |  |  |
| Menus, footer, colors, fonts and social links (`appearance.manage`) | Yes | Yes | Yes |  |  |  |  |
| Edit, replace and delete media (`media.manage`) | Yes | Yes | Yes |  | Yes |  |  |
| Search engine titles and settings (`seo.manage`) | Yes | Yes | Yes |  |  |  |  |
| Publish: without it, changes stay drafts (`content.publish`) | Yes | Yes | Yes |  |  |  |  |
| Sales reports and website speed (`reports.view`) | Yes | Yes |  |  |  |  |  |
| Store, checkout and tracking settings (`settings.manage`) | Yes | Yes |  |  |  |  |  |
| Add staff and change what they can do (`staff.manage`) | Yes |  |  |  |  |  |  |
| See what everyone changed (`activity.view`) | Yes |  |  |  |  |  |  |

The API checks each request; the dashboard only hides what would be refused. Nobody can give a role or a person more than they hold themselves, change their own access, or change a super admin without being one. A new password, blocking or "Sign out everywhere" ends the person's sessions. An open tab can keep working for up to 15 minutes, until its access token runs out.

## Data

New collection: `WebVital`, daily counts per kind of page and device, deleted after 90 days.

New fields, all optional or with defaults:

| Model | Fields |
| --- | --- |
| `Category` | `slug` (unique), `previousSlugs`, `description`, `imageAlt` |
| `Page` | `kind`, `draft`, `previousSlugs`, `banner`, `sections`, `seo.image` |
| `Journal` | `seo` |
| `Media` | `kind`, `width`, `height` |
| `Role` | `version` |
| `User` | `lastLoginAt` |
| `ActivityLog` | `subject`, `ip` |

New indexes: categories by `slug` and `previousSlugs`, pages by `previousSlugs` and by `kind` with `updatedAt`, journal posts by `isActive` with `publishedAt`, media by `createdAt`. MongoDB builds them when the API starts.

### Migration

`npm run migrate` in `uomo-backend` gives categories an address, writes the new permissions into existing roles and adds the suggested roles that are missing. It deletes nothing.

```bash
npm run migrate              # only prints what it would change
npm run migrate -- --apply   # writes a backup of the records first, then changes them
```

It can be run again safely. The site also works before it has run: old roles keep what they allowed, and links to categories without an address go to `/shop?category=…`.

## Security

- Permissions on every dashboard route, and the publishing right checked separately
- HTML cleaned when saved; links and image addresses validated; tracking IDs must match their format, because they end up in a script
- Uploads are recognised by their content instead of their name, and pictures are encoded again, which removes hidden data such as location
- Rate limits on sign-in, forms and speed measurements
- Strict transport security, `object-src 'none'` and `base-uri 'self'` on the storefront, and only the dashboard may frame the preview
- The activity log records who changed what, and sign-ins

There is no full content security policy for scripts. Next.js writes inline scripts, and allowing only those with a nonce would stop pages from being served from the cache.

## SEO

Clean category addresses with canonical links from the old ones, titles and descriptions for every kind of page, share images, X cards, breadcrumbs and structured data, a sitemap with categories, one main heading per page, Google and Bing verification.

## Speed

Lighthouse 13.9.1 in Chrome on the production build with demo data, all on one computer. The previous commit and the new code were measured in turn. Mobile is Lighthouse's slowed-down phone, three runs each.

| Mobile | Performance before | Performance now | Main content shown (LCP) | Blocking time (TBT) | Downloaded |
| --- | --- | --- | --- | --- | --- |
| Homepage | 99, 96, 98 | 95, 95, 95 | 2.1 to 2.7 s, now 1.1 s | 72 to 91 ms, now 253 to 272 ms | 1256 KB, now 496 KB |
| Shop | 84, 84, 84 | 99, 99, 98 | 3.4 to 3.6 s, now 1.1 s | 63 to 96 ms, now 128 to 177 ms | 1002 KB, now 484 KB |
| Product | 89, 91, 97 | 93, 97, 94 | 2.6 to 3.7 s, now 1.1 to 1.2 s | 83 to 102 ms, now 205 to 311 ms | 978 KB, now about 510 KB |

On desktop all three score 100, before and now, with the main content at about 0.3 s instead of 0.7 s.

Accessibility, best practices and SEO are 100 on the 12 public pages measured. The cart and the sign-in page score 66 for SEO because they are kept out of search engines on purpose.

**Mobile performance is not 100.** The styles are now sent inside the page, which shows it much sooner but makes the page itself larger, and that raises the blocking time. Removing `inlineCss` in `next.config.mjs` reverses the trade: in tests the homepage then scored 96 to 97 with its main content at about 2.4 s. The rest is React starting up. A live server with your own pictures will give other numbers; the "Speed" screen shows what visitors get.

## Checks

| Check | Result |
| --- | --- |
| API tests | 97 of 97 pass (64 older, 33 new) |
| Lint and types | No errors; 15 hot-reload warnings in the dashboard |
| Production builds | Storefront and dashboard build |
| `npm audit --omit=dev` | 0 in all three apps |
| Browser journeys: page from draft to live and back, built-in page, homepage draft, media, categories, staff, activity, SEO, tracking consent, category filters, and what three roles can see and do | Pass |
| Accessibility (axe, WCAG A and AA) and sideways overflow, 16 storefront pages and 17 dashboard screens at 375 and 1366 px | No findings |
| Migration | Tried on the local demo database: dry run, change, run again |

Not tested: live Cloudinary, email and payments, your live data, real analytics accounts, browsers other than Chrome, and screen readers.

## Releasing

1. Back up the live database.
2. Try the new API and `npm run migrate` on a copy of it.
3. Deploy the API, then run the migration, then deploy the storefront and the dashboard.
4. Upload a picture and a PDF, and send yourself a password reset link, to check Cloudinary and email. Cloudinary may refuse to deliver PDFs until that is allowed under Settings, Security.
5. Give each member of staff the right role, and describe the pictures listed under Media library, "Without a description".

The older steps in [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md#release) still apply.
