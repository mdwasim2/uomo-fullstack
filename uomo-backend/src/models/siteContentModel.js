const mongoose = require("mongoose");

/**
 * One document per key:
 * - "settings": store details, appearance, navigation and SEO
 * - "home": homepage sections, with an unpublished draft beside the live copy
 * The shape of `data` and `draft` is enforced by the zod schemas in src/cms.
 */
const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    draft: { type: mongoose.Schema.Types.Mixed, default: null },
    publishedAt: { type: Date },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, minimize: false },
);

module.exports = mongoose.model("SiteContent", siteContentSchema);
