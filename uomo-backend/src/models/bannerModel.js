const mongoose = require("mongoose");

const bannerSchema = new mongoose.Schema(
  {
    bgImage: { type: String, required: true },
    title: { type: String, trim: true },
    subtitle: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Banner", bannerSchema);
