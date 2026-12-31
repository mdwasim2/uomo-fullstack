# Uomo

An online fashion store in three apps, each with its own `package.json`:

| Folder | What it is | Built with | Port |
| --- | --- | --- | --- |
| `uomo-backend` | REST API | Express, MongoDB | 5000 |
| `uomo-final` | Storefront | Next.js, React | 3000 |
| `uomo-dashboard` | Dashboard for the store's team | Vite, React, TypeScript | 5174 |

The homepage, pages, menus, theme, delivery and checkout options are edited in the dashboard and appear in the storefront within about 30 seconds.

## Run it locally

You need Node 20 or newer and a MongoDB **replica set**, because orders use transactions. For example, with Docker:

```bash
docker run -d --name uomo-mongo -p 127.0.0.1:27017:27017 mongo:7 --replSet rs0
docker exec uomo-mongo mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})"
```

Create the three `.env` files from [docs/ENVIRONMENT.md](docs/ENVIRONMENT.md). A minimum for development:

```bash
# uomo-backend/.env
MONGO_URI=mongodb://127.0.0.1:27017/uomo_dev?directConnection=true
JWT_SECRET=any-long-random-text
UPLOAD_DRIVER=local
FRONTEND_URL=http://localhost:5174

# uomo-final/.env
NEXT_PUBLIC_BACKEND_API_URL=http://localhost:5000/api

# uomo-dashboard/.env
VITE_API_BASE_URL=http://localhost:5000/api
```

Then, in each folder, run `npm install` and:

```bash
npm run seed:dev                # uomo-backend, once: demo data
npm run dev                     # uomo-backend
npm run dev                     # uomo-final
npm run dev -- --port 5174      # uomo-dashboard
```

`seed:dev` **empties the database first** and refuses to run against anything but a local one. Sign in to the dashboard with `admin@example.com` and `Password123!`.

## Check a change

| | Command |
| --- | --- |
| Lint | `npm run lint` in each folder |
| API tests | `TEST_MONGO_URI="mongodb://127.0.0.1:27017/?directConnection=true" npm test` in `uomo-backend` |
| Types and build | `npm run build` in `uomo-dashboard` and `uomo-final` |

## More

- [Website editor, roles, SEO and speed](docs/CMS.md)
- [API](docs/API.md)
- [Environment variables](docs/ENVIRONMENT.md)
- [Project audit](PROJECT_AUDIT.md), [implementation plan](IMPLEMENTATION_PLAN.md) and [report of the overhaul](OVERNIGHT_REPORT.md)
- [CLAUDE.md](CLAUDE.md): conventions and things that surprise people in the code
