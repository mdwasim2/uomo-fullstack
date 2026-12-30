require("dotenv").config();
const fs = require("fs");
const https = require("https");
const app = require("./app");
const connectDB = require("./config/db");
const { assertEnvironment } = require("./utils/env");
const dns = require("dns");
dns.setServers(["1.1.1.1", "1.0.0.1"]);
const PORT = process.env.PORT || 5000;
const SSL_ENABLED = process.env.SSL_ENABLED === "true";

assertEnvironment();

connectDB()
  .then(() => {
    if (SSL_ENABLED) {
      const keyPath = process.env.SSL_KEY_PATH;
      const certPath = process.env.SSL_CERT_PATH;

      if (!keyPath || !certPath) {
        console.error(
          "SSL is enabled but SSL_KEY_PATH or SSL_CERT_PATH is missing",
        );
        process.exit(1);
      }

      const key = fs.readFileSync(keyPath);
      const cert = fs.readFileSync(certPath);

      https.createServer({ key, cert }, app).listen(PORT, () => {
        console.log(
          `HTTPS server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
        );
      });
    } else {
      app.listen(PORT, () => {
        console.log(
          `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
        );
      });
    }
  })
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });
