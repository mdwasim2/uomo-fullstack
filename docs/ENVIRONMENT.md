# Environment variables

Names the code reads. Keep the values out of git: `.env` files are ignored, `.env.example` files are not, so examples must only hold placeholders.

## API (`uomo-backend/.env`)

| Name | Needed | What it does |
| --- | --- | --- |
| `MONGO_URI` | always | MongoDB connection. Orders use transactions, so it must be a replica set (Atlas is) |
| `JWT_SECRET` | in production | Signs sessions. Or set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` separately. Production does not start without real values |
| `NODE_ENV` | in production | `production` |
| `PORT` | no | 5000 by default |
| `STOREFRONT_URL` | in production | Address of the shop: CORS, password reset links, return from payment |
| `DASHBOARD_URL` | in production | Address of the dashboard, for CORS |
| `FRONTEND_URL` | no | More allowed origins, separated by commas |
| `PUBLIC_API_URL` | for online payment | Public address of the API, without `/api`. SSLCommerz calls it back |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | in production | Image storage |
| `UPLOAD_DRIVER` | no | `local` stores images on disk, for development |
| `MAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | for password reset | Without them reset links are only logged in development, and refused in production |
| `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD` | for online payment | |
| `SSLCOMMERZ_SANDBOX` | no | `false` takes real payments. Anything else uses the sandbox |
| `INSIDE_DHAKA_CHARGE`, `OUTSIDE_DHAKA_CHARGE` | no | Starting delivery charges, until they are set in the dashboard |
| `STORE_UTC_OFFSET` | no | Time zone of reports, such as `+06:00` |
| `TRUST_PROXY` | no | Number of proxies in front of the API. 1 in production |
| `RATE_LIMIT_DISABLED` | never in production | `true` turns rate limits off for tests |
| `BACKUP_DIR` | no | Where `npm run migrate` writes its backup. `uomo-backend/backups` by default |
| `SSL_ENABLED`, `SSL_KEY_PATH`, `SSL_CERT_PATH` | no | Serve HTTPS directly |

## Storefront (`uomo-final/.env`)

Read when the site is built, so rebuild after a change.

| Name | Needed | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_BACKEND_API_URL` | always | The API, including `/api` |
| `NEXT_PUBLIC_SITE_URL` | in production | Public address of the shop, for canonical links and the sitemap |
| `NEXT_PUBLIC_DASHBOARD_URL` | in production | The only site allowed to show the homepage preview |
| `NEXT_PUBLIC_BACKEND_TIMEOUT_MS` | no | Request timeout |
| `NEXT_PUBLIC_LAUNCH_DATE` | no | Countdown on `/coming-soon` |

## Dashboard (`uomo-dashboard/.env`)

| Name | Needed | What it does |
| --- | --- | --- |
| `VITE_API_BASE_URL` | always | The API, including `/api` |
| `VITE_STOREFRONT_URL` | in production | The shop, for links and the live preview |
