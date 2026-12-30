// Reset a forgotten dashboard password. Run it in your own terminal:
//   node scripts/reset-password.js
// Uses MONGO_URI from uomo-backend/.env. Changes only the chosen account's
// password (and signs out its old sessions).
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const readline = require("readline");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../src/models/userModel");
const Product = require("../src/models/productModel");

const LIVE_API = "https://uomo-backend.onrender.com/api";

const ask = (question, { hidden = false } = {}) =>
  new Promise((resolve, reject) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
      historySize: 0,
    });
    rl.on("SIGINT", () => {
      rl.close();
      reject(new Error("Cancelled. Nothing was changed."));
    });
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    // The question is already printed; stop echoing what is typed after it
    if (hidden) rl._writeToOutput = () => {};
  });

const mask = (value = "") =>
  value.replace(/^(.{2})[^@]*/, (_, start) => `${start}***`);

const isLiveDatabase = async () => {
  try {
    const res = await fetch(`${LIVE_API}/products?limit=1`);
    const id = (await res.json()).items[0]._id;
    return Boolean(await Product.exists({ _id: id }));
  } catch {
    return null;
  }
};

const main = async () => {
  if (!process.stdin.isTTY) throw new Error("Run this in a normal terminal.");
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in .env");

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 15000,
  });

  const live = await isLiveDatabase();
  console.log(
    `Database: ${live === null ? "could not check if it is live" : live ? "LIVE (same as the Render backend)" : "NOT the live one - login on the live site will not change"}`,
  );

  const staff = await User.find({ role: { $in: ["admin", "merchant"] } })
    .select("email phone role merchantStatus isActive")
    .lean();
  console.log("\nAccounts that can use the dashboard:");
  staff.forEach((u) =>
    console.log(
      `  ${mask(u.email || u.phone)}  ${u.role}${u.role === "merchant" ? ` (${u.merchantStatus})` : ""}${u.isActive === false ? "  INACTIVE" : ""}`,
    ),
  );
  if (!staff.length) console.log("  none");

  const identifier = (await ask("\nFull email or phone: ")).trim();
  const user = identifier
    ? await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] })
    : null;
  if (!user) throw new Error("Account not found. Nothing was changed.");
  console.log(`Found a ${user.role} account.`);

  const password = await ask("New password (hidden, 8+ characters): ", {
    hidden: true,
  });
  if (password.length < 8)
    throw new Error("Password is too short. Nothing was changed.");
  if (password !== (await ask("Type it again: ", { hidden: true })))
    throw new Error("Passwords do not match. Nothing was changed.");
  if ((await ask('Type "yes" to change it: ')).trim().toLowerCase() !== "yes")
    throw new Error("Cancelled. Nothing was changed.");

  await User.updateOne(
    { _id: user._id },
    { $set: { password: await bcrypt.hash(password, 12) }, $unset: { refreshToken: 1 } },
  );
  console.log("Password changed. You can sign in now.");
};

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
