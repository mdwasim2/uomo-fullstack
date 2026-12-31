const { z } = require("zod");
const WebVital = require("../../models/webVitalModel");
const { UTC_OFFSET } = require("../../utils/query");

/** Width of a range, and Google's limits for "good" and "poor". */
const METRICS = {
  LCP: { step: 100, good: 2500, poor: 4000 },
  INP: { step: 20, good: 200, poor: 500 },
  CLS: { step: 0.01, good: 0.1, poor: 0.25 },
  FCP: { step: 100, good: 1800, poor: 3000 },
  TTFB: { step: 50, good: 800, poor: 1800 },
};
const LAST_RANGE = 200;
const PAGES = [
  "home",
  "shop",
  "category",
  "product",
  "journal",
  "page",
  "checkout",
  "account",
];

const vitalsSchema = z.object({
  page: z.enum(PAGES),
  device: z.enum(["mobile", "desktop"]),
  metrics: z.partialRecord(
    z.enum(Object.keys(METRICS)),
    z.number().min(0).max(600000),
  ),
});

const dayOf = (time) => {
  const [hours, minutes] = UTC_OFFSET.split(":").map(Number);
  const offset = (hours * 60 + Math.sign(hours || 1) * minutes) * 60000;
  return new Date(time + offset).toISOString().slice(0, 10);
};

const record = async ({ page, device, metrics }) => {
  const inc = Object.fromEntries(
    Object.entries(metrics).map(([name, value]) => [
      `ranges.${name}.${Math.min(LAST_RANGE, Math.floor(value / METRICS[name].step))}`,
      1,
    ]),
  );
  if (!Object.keys(inc).length) return;
  await WebVital.updateOne(
    { day: dayOf(Date.now()), page, device },
    { $inc: inc },
    { upsert: true },
  );
};

const addUp = (docs, name) => {
  const total = new Map();
  docs.forEach((doc) =>
    Object.entries(doc.ranges?.[name] || {}).forEach(([range, count]) =>
      total.set(Number(range), (total.get(Number(range)) || 0) + count),
    ),
  );
  return [...total].sort(([a], [b]) => a - b);
};

/** The value three out of four visits stay under, as Google measures it. */
const summarize = (docs) =>
  Object.fromEntries(
    Object.entries(METRICS).map(([name, { step, good, poor }]) => {
      const rows = addUp(docs, name);
      const visits = rows.reduce((sum, [, count]) => sum + count, 0);
      if (!visits) return [name, null];
      let passed = 0;
      const [range] = rows.find(([, count]) => {
        passed += count;
        return passed >= visits * 0.75;
      });
      const value = Number(((range + 1) * step).toFixed(2));
      return [
        name,
        {
          value,
          visits,
          rating: value <= good ? "good" : value <= poor ? "fair" : "poor",
        },
      ];
    }),
  );

const getVitals = async ({ days, device }) => {
  const length = Math.min(90, Math.max(1, Number(days) || 28));
  const docs = await WebVital.find({
    day: { $gt: dayOf(Date.now() - length * 86400000) },
    ...(["mobile", "desktop"].includes(device) && { device }),
  }).lean();
  return {
    days: length,
    all: summarize(docs),
    pages: PAGES.map((page) => ({
      page,
      metrics: summarize(docs.filter((doc) => doc.page === page)),
    })).filter((row) => Object.values(row.metrics).some(Boolean)),
  };
};

module.exports = { vitalsSchema, record, getVitals };
