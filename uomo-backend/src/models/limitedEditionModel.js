const mongoose = require("mongoose");

const limitedEditionSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

limitedEditionSchema.index({ product: 1 }, { unique: true });

module.exports = mongoose.model("LimitedEdition", limitedEditionSchema);
