const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "order",
        "cart",
        "return",
        "stock",
        "review",
        "message",
        "merchant",
        "payment",
      ],
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String, default: "" },
    // Path inside the dashboard
    link: { type: String, default: "" },
    // Names what the notice is about, when a newer one should replace it
    key: { type: String },
    // Only staff holding this permission see it
    permission: { type: String, required: true },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true },
);

notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });
notificationSchema.index({ key: 1 }, { sparse: true });

module.exports = mongoose.model("Notification", notificationSchema);
