const mongoose = require("mongoose");

const springCollectionSchema = new mongoose.Schema(
  {
    bgImage: { type: String, required: true },
    title: { type: String, trim: true, default: "Spring" },
    subtitle: { type: String, trim: true, default: "Collection" },
    label: { type: String, trim: true, default: "DEAL OF THE WEEK" },
    buttonText: { type: String, trim: true, default: "SHOP NOW" },
    buttonLink: { type: String, trim: true, default: "/shop" },
    countdownEndDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("SpringCollection", springCollectionSchema);
