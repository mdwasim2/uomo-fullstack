const mongoose = require("mongoose");
const httpError = require("./httpError");

const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Case-insensitive "contains" match with user input escaped. */
const contains = (value) => ({
  $regex: escapeRegex(String(value).slice(0, 100)),
  $options: "i",
});

/** page/limit/sort from a query string, clamped to safe values. */
const parseListOptions = (
  query = {},
  { limit = 20, maxLimit = 200, sort = "-createdAt" } = {},
) => {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const size = Math.min(
    maxLimit,
    Math.max(1, Math.floor(Number(query.limit)) || limit),
  );
  const requested = typeof query.sort === "string" ? query.sort : "";
  return {
    page,
    limit: size,
    skip: (page - 1) * size,
    sort: /^-?[a-zA-Z][\w.]*$/.test(requested) ? requested : sort,
  };
};

const assertObjectId = (id, label = "id") => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, `Invalid ${label}`);
  return id;
};

/** The store's clock. Servers usually run in UTC; "today" must not. */
const UTC_OFFSET = /^[+-]\d{2}:\d{2}$/.test(process.env.STORE_UTC_OFFSET || "")
  ? process.env.STORE_UTC_OFFSET
  : "+06:00";

const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || "");
const startOfDay = (day) => new Date(`${day}T00:00:00.000${UTC_OFFSET}`);
const endOfDay = (day) => new Date(`${day}T23:59:59.999${UTC_OFFSET}`);

/** Start and end dates from ?from=YYYY-MM-DD&to=YYYY-MM-DD (inclusive). */
const parseDateRange = ({ from, to } = {}) => {
  const range = {};
  if (isDay(from) && !Number.isNaN(startOfDay(from).getTime())) {
    range.$gte = startOfDay(from);
  }
  if (isDay(to) && !Number.isNaN(endOfDay(to).getTime())) {
    range.$lte = endOfDay(to);
  }
  return Object.keys(range).length ? range : null;
};

const slugify = (value = "") =>
  String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Append -2, -3… until no other document of the model uses the slug. */
const uniqueSlug = async (Model, value, excludeId) => {
  const base = slugify(value) || "item";
  for (let n = 1; ; n += 1) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const clash = await Model.exists({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    });
    if (!clash) return slug;
  }
};

module.exports = {
  escapeRegex,
  contains,
  parseListOptions,
  parseDateRange,
  UTC_OFFSET,
  assertObjectId,
  slugify,
  uniqueSlug,
};
