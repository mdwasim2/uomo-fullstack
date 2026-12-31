# Project audit

What the three apps looked like before the overhaul on branch `platform-overhaul` (compared with `main`), and what became of each finding.

## API

| Found | Now |
| --- | --- |
| `POST /orders` trusted prices, totals and payment status sent by the browser | The server works out every amount; the browser's total is only compared |
| Stock never went down after an order | Reserved in a transaction, returned on cancellation, with a history |
| User lists returned password hashes and refresh tokens | Never selected or returned |
| Session secrets fell back to text in the source code | Production refuses to start without real secrets |
| Merchants could edit any branch, and mark their own records active | Checked by owner |
| `req.user._id` was undefined in the merchant controllers | Fixed |
| Hidden products were public | Only published and approved products are |
| Size and color filters compared text with ids, so nothing matched | Work on the variants |
| Search text went into queries as a raw pattern | Escaped, and inputs are validated |
| SSLCommerz sent customers back to addresses that did not exist, and Stripe charged a price sent by the browser | SSLCommerz is complete and verified with the gateway. Stripe, which no page used, is removed |
| One session per user; refreshing only worked with cookies | Several devices; the refresh token can be sent in the body |
| The cookie won over the `Authorization` header, so the two sites mixed up accounts on localhost | The header wins |
| Business errors answered 500 | 400, 401, 403, 404 or 409 with a message |
| A delivery charge of 0 was ignored | Respected |
| Only admins had access to the dashboard, all or nothing | Staff roles with permissions |
| No tests | 64 API tests |

## Dashboard

A purchased template with demo pages (charts, UI elements, blank pages) around partly working tables. Some buttons called addresses that did not exist. There was no way to edit the website, manage stock, coupons, returns or staff. It has been replaced.

## Storefront

| Found | Now |
| --- | --- |
| Hero, deal and countdown fell back to invented content | From the homepage editor; empty sections stay hidden |
| Free delivery, 24/7 support and money-back claims that nothing supported | Built from the store's delivery and payment settings |
| Fake address, phone and partner logos; placeholder text on About, Terms and FAQ | From the dashboard |
| A photo of a celebrity in the newsletter popup | No longer shown |
| No menu on phones, dead links and buttons | Every link and button leads somewhere |
| "Update cart" emptied the cart; the coupon button did nothing | Both work |
| Saving account details showed success without saving | Saves |
| No sitemap or robots file; the same description on every page | Metadata, sitemap, robots and structured data for each page |

The website editor, roles and speed were audited again later: see [docs/CMS.md](docs/CMS.md).

## Still true

See "Remaining issues" in [OVERNIGHT_REPORT.md](OVERNIGHT_REPORT.md).
