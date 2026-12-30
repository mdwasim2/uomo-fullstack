const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const { sanitizeInput, apiLimiter } = require("./middlewares/security");
const { UPLOAD_DIR } = require("./utils/cloudinary");
const apiRoutes = require("./routes");

const app = express();
const isProduction = process.env.NODE_ENV === "production";

// Behind a proxy the visitor's address is in X-Forwarded-For. Trusting it
// without a proxy would let anyone dodge the rate limits.
app.set(
  "trust proxy",
  Number(process.env.TRUST_PROXY ?? (isProduction ? 1 : 0)),
);

const allowedOrigins = [
  ...String(process.env.FRONTEND_URL || "").split(","),
  process.env.STOREFRONT_URL,
  process.env.DASHBOARD_URL,
  "https://uomo-final.vercel.app",
  ...(isProduction
    ? []
    : [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",
      ]),
]
  .map((origin) =>
    String(origin || "")
      .trim()
      .replace(/\/$/, ""),
  )
  .filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    exposedHeaders: ["Content-Disposition"],
  }),
);
app.use(compression());
app.use(morgan(isProduction ? "combined" : "dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(cookieParser());
app.use(sanitizeInput);

// Only holds files when images are stored on disk instead of Cloudinary
app.use(
  "/uploads",
  express.static(UPLOAD_DIR, { maxAge: "30d", immutable: true, index: false }),
);

app.use("/api", apiLimiter, apiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
