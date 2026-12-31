# Uomo API

Express and Mongoose, everything under `/api` on port 5000. See the [root README](../README.md) to run it, [docs/API.md](../docs/API.md) for the endpoints and [docs/ENVIRONMENT.md](../docs/ENVIRONMENT.md) for the settings.

```bash
npm run dev        # restart on change
npm start          # production
npm run lint
npm test           # needs a local MongoDB replica set, see TEST_MONGO_URI
npm run seed:dev   # EMPTIES a local database and fills it with demo data
```

Each feature is a folder in `src/` with `routes/`, `controllers/` and `services/`. Smaller ones have their handlers in the routes file. Models are shared in `src/models/`.
