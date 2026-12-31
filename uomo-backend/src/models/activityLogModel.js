const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    userName: { type: String, default: "" },
    action: { type: String, required: true },
    // The name of what was changed
    subject: { type: String, default: "" },
    // Sign-ins only
    ip: { type: String },
    method: { type: String, required: true },
    path: { type: String, required: true },
    area: { type: String, required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// A year of history is kept
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });

module.exports = mongoose.model("ActivityLog", activityLogSchema);
