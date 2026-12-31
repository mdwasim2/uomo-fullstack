const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    image: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    // Older categories have none until they are saved; see withSlug
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    previousSlugs: { type: [String], index: true, default: undefined },
    description: { type: String, trim: true, default: "", maxlength: 1000 },
    imageAlt: { type: String, trim: true, default: "", maxlength: 300 },
    slotPosition: { type: Number, min: 1, max: 4 },
    subtitle: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    seo: {
      title: { type: String, trim: true, default: "" },
      description: { type: String, trim: true, default: "" },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Category", categorySchema);
