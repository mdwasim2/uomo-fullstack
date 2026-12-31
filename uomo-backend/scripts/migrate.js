/**
 * Bring an existing database up to date. Nothing is deleted, and nothing is
 * written without --apply:
 *
 *   npm run migrate              list what would change
 *   npm run migrate -- --apply   back up the records it touches, then change them
 *
 * The API also works before this has run: roles and categories saved by older
 * versions are read as if they were already up to date.
 */
require("dotenv").config();
const fs = require("fs/promises");
const path = require("path");
const mongoose = require("mongoose");
const Category = require("../src/models/categoryModel");
const Role = require("../src/models/roleModel");
const { slugify, uniqueSlug } = require("../src/utils/query");
const {
  DEFAULT_ROLES,
  ROLE_VERSION,
  rolePermissions,
} = require("../src/utils/permissions");

const isApplying = process.argv.includes("--apply");

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
  // Indexes are part of the change, so a trial run must not build them
  mongoose.set("autoIndex", false);
  mongoose.set("autoCreate", false);
  await mongoose.connect(process.env.MONGO_URI);
  const { host, name } = mongoose.connection;
  console.log(`${isApplying ? "Changing" : "Checking"} ${name} on ${host}\n`);

  const [categories, roles, allRoles] = await Promise.all([
    Category.find({ slug: null }).sort("displayOrder title").lean(),
    Role.find({ version: { $not: { $gte: ROLE_VERSION } } }).lean(),
    Role.find().select("name").lean(),
  ]);
  const names = new Set(allRoles.map((role) => role.name.toLowerCase()));
  // An empty list is filled by the dashboard itself
  const newRoles = allRoles.length
    ? DEFAULT_ROLES.filter((role) => !names.has(role.name.toLowerCase()))
    : [];

  categories.forEach((item) =>
    console.log(`Category "${item.title}" gets an address`),
  );
  roles.forEach((role) => {
    const added = rolePermissions(role).filter(
      (key) => !role.permissions.includes(key),
    );
    console.log(
      `Role "${role.name}" ${added.length ? `gets ${added.join(", ")}` : "is marked as up to date"}`,
    );
  });
  newRoles.forEach((role) => console.log(`New role "${role.name}"`));
  const total = categories.length + roles.length + newRoles.length;

  if (!isApplying) {
    console.log(
      total
        ? "\nNothing was changed. Run again with --apply to do this."
        : "Everything is up to date.",
    );
    return;
  }

  if (categories.length + roles.length) {
    const folder =
      process.env.BACKUP_DIR || path.resolve(__dirname, "../backups");
    const file = path.join(
      folder,
      `before-migrate-${new Date().toISOString().replace(/[:.]/g, "-")}.json`,
    );
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(file, JSON.stringify({ categories, roles }, null, 2));
    console.log(`\nBackup: ${file}`);
  }
  for (const item of categories) {
    await Category.updateOne(
      { _id: item._id, slug: null },
      {
        $set: {
          slug: await uniqueSlug(
            Category,
            slugify(item.title) || "category",
            item._id,
          ),
        },
      },
      { timestamps: false },
    );
  }
  for (const role of roles) {
    await Role.updateOne(
      { _id: role._id },
      { $set: { permissions: rolePermissions(role), version: ROLE_VERSION } },
    );
  }
  if (newRoles.length) {
    await Role.insertMany(
      newRoles.map((role) => ({ ...role, version: ROLE_VERSION })),
    );
  }
  console.log(total ? `${total} changes made.` : "Everything is up to date.");
};

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
