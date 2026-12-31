const SiteContent = require("../../models/siteContentModel");
const { settingsSchema } = require("../schemas/settingsSchema");

const KEY = "settings";
const CACHE_MS = 15 * 1000;
let cache = null;

const isObject = (value) =>
  value && typeof value === "object" && !Array.isArray(value);

/** Settings saved so far, with defaults for everything never edited. */
const getSettings = async () => {
  if (cache && cache.expires > Date.now()) return cache.value;
  const saved = await SiteContent.findOne({ key: KEY }).lean();
  const parsed = settingsSchema.safeParse(saved?.data || {});
  // A value an older version allowed must not take the storefront down
  const value = parsed.success ? parsed.data : settingsSchema.parse({});
  cache = { value, expires: Date.now() + CACHE_MS };
  return value;
};

/** Merge one level deep, so a form can send only the group it edits. */
const updateSettings = async (changes, userId) => {
  cache = null;
  const current = await getSettings();
  const merged = { ...current };
  Object.entries(changes).forEach(([key, value]) => {
    merged[key] =
      isObject(value) && isObject(current[key])
        ? { ...current[key], ...value }
        : value;
  });

  const data = settingsSchema.parse(merged);
  await SiteContent.updateOne(
    { key: KEY },
    { $set: { data, updatedBy: userId } },
    { upsert: true },
  );
  cache = null;
  return data;
};

const clearCache = () => {
  cache = null;
};

module.exports = { getSettings, updateSettings, clearCache };
