# Uomo storefront

Next.js (App Router) and React on port 3000. See the [root README](../README.md) to run it and [docs/ENVIRONMENT.md](../docs/ENVIRONMENT.md) for the settings.

```bash
npm run dev
npm run build && npm start
npm run lint
```

| Folder in `src/` | Contents |
| --- | --- |
| `app/` | Routes. Thin files that fetch data and render a component |
| `component/` | The interface, by feature. Shared parts are in `component/common/` |
| `api/` | `serverFetch.js` for server components, `apiInstans.js` for the browser |
| `store/` | Zustand stores: session, cart, wishlist, notices, open panels |
| `coustomHook/` | React hooks |
| `lib/` | Helpers: products, addresses, SEO, settings |

The homepage is a list of sections from the dashboard, drawn by `component/layouts/home/HomeSections.jsx`. `/preview/home` draws unsaved ones inside the dashboard's editor.
