const mongoose = require("mongoose");

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // "builtin" pages are drawn by the storefront: see cms/builtInPages.js
    kind: { type: String, enum: ["page", "builtin"], default: "page" },
    // Old addresses keep working after a published page moves
    previousSlugs: { type: [String], index: true, default: undefined },
    content: { type: String, default: "" },
    banner: {
      image: { type: String, default: "" },
      text: { type: String, trim: true, default: "" },
      textColor: { type: String, enum: ["dark", "light"], default: "dark" },
    },
    // Same shape as the homepage's; checked by sectionsSchema
    sections: { type: [mongoose.Schema.Types.Mixed], default: [] },
    // Changes to a published page that are not live yet
    draft: { type: mongoose.Schema.Types.Mixed, default: null },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    // Unlisted pages open from their link but stay out of search and the sitemap
    isListed: { type: Boolean, default: true },
    seo: {
      title: { type: String, trim: true, default: "" },
      description: { type: String, trim: true, default: "" },
      image: { type: String, default: "" },
    },
    publishedAt: { type: Date },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, minimize: false },
);

pageSchema.index({ kind: 1, updatedAt: -1 });

module.exports = mongoose.model("Page", pageSchema);
