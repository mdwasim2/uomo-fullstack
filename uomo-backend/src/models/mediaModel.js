const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, unique: true },
    filename: { type: String, trim: true, default: "" },
    alt: { type: String, trim: true, default: "", maxlength: 300 },
    folder: { type: String, trim: true, default: "library", index: true },
    mimeType: { type: String, default: "" },
    size: { type: Number, default: 0 },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Media", mediaSchema);
