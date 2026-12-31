const mongoose = require("mongoose");

/**
 * Loading speed as visitors measured it: one document per day, kind of page and
 * device, holding counts per value range. Nothing about the visitor is kept.
 */
const webVitalSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    page: { type: String, required: true },
    device: { type: String, enum: ["mobile", "desktop"], required: true },
    // { LCP: { "24": 7 } }: seven visits in the 24th range
    ranges: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

webVitalSchema.index({ day: 1, page: 1, device: 1 }, { unique: true });
webVitalSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 86400 });

module.exports = mongoose.model("WebVital", webVitalSchema);
