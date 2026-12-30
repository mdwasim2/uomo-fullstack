const mongoose = require("mongoose");

const salesTargetSchema = new mongoose.Schema(
  {
    periodType: {
      type: String,
      enum: ["weekly", "monthly"],
      required: true,
    },
    periodKey: {
      type: String,
      required: true,
      trim: true,
    },
    periodStart: {
      type: Date,
      required: true,
    },
    periodEnd: {
      type: Date,
      required: true,
    },
    targetAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    setBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

salesTargetSchema.index({ periodType: 1, periodKey: 1 }, { unique: true });

module.exports = mongoose.model("SalesTarget", salesTargetSchema);
