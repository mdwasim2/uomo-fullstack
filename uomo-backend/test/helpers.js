const mongoose = require("mongoose");

/**
 * Tests run against a throwaway database on a local MongoDB. TEST_MONGO_URI
 * may name another server, but never the one in .env.
 */
const base = process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/";
process.env.NODE_ENV = "test";
process.env.UPLOAD_DRIVER = "local";
process.env.JWT_ACCESS_SECRET = "test-access-secret-value";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-value";
process.env.RATE_LIMIT_DISABLED = "true";
process.env.SSLCOMMERZ_STORE_ID = "teststore";
process.env.SSLCOMMERZ_STORE_PASSWORD = "testpass";

const app = require("../src/app");
const User = require("../src/models/userModel");
const { hashPassword } = require("../src/auth/services/authService");

const PASSWORD = "Password123!";
let server;
let origin;

const start = async () => {
  const uri = new URL(base);
  uri.pathname = `/uomo_test_${process.pid}`;
  await mongoose.connect(uri.toString(), { serverSelectionTimeoutMS: 5000 });
  await Promise.all(Object.values(mongoose.models).map((item) => item.init()));
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  origin = `http://127.0.0.1:${server.address().port}/api`;
};

const stop = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await new Promise((resolve) => server.close(resolve));
};

/** Call the API; returns { status, body, headers }. */
const api = async (method, path, { token, body, form, redirect } = {}) => {
  const response = await fetch(`${origin}${path}`, {
    method,
    redirect: redirect || "follow",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: form || (body ? JSON.stringify(body) : undefined),
  });
  const text = await response.text();
  let parsed = text;
  try {
    parsed = JSON.parse(text);
  } catch (_error) {
    // CSV and redirects are not JSON
  }
  return { status: response.status, body: parsed, headers: response.headers };
};

const createUser = async (fields) =>
  User.create({
    name: "Test Person",
    password: await hashPassword(PASSWORD),
    ...fields,
  });

const signIn = async (email) => {
  const { body } = await api("POST", "/auth/login", {
    body: { identifier: email, password: PASSWORD },
  });
  return body.accessToken;
};

module.exports = { start, stop, api, createUser, signIn, PASSWORD };
