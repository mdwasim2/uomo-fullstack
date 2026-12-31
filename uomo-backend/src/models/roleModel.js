const mongoose = require("mongoose");
const { ALL_PERMISSIONS } = require("../utils/permissions");

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, trim: true, default: "" },
    permissions: [{ type: String, enum: ALL_PERMISSIONS }],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Role", roleSchema);
