const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    firstName: { type: String, trim: true, default: "" },
    lastName: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
    streetAddress: { type: String, trim: true, default: "" },
    streetAddress2: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    postalCode: { type: String, trim: true, default: "" },
    country: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      sparse: true,
    },
    phone: {
      type: String,
      unique: true,
      trim: true,
      sparse: true,
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["user", "admin", "merchant", "staff"],
      default: "user",
    },
    // Merchant specific fields
    merchantStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: undefined,
      required: function () {
        return this.role === "merchant";
      },
    },
    businessName: {
      type: String,
      trim: true,
      required: function () {
        return this.role === "merchant";
      },
    },
    businessDescription: { type: String, trim: true },
    businessAddress: { type: String, trim: true },
    profileImage: { type: String, trim: true },
    addressLine1: { type: String, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    country: { type: String, trim: true },
    billingAddress: {
      type: addressSchema,
      default: () => ({}),
    },
    shippingAddress: {
      type: addressSchema,
      default: () => ({}),
    },
    // Permissions for role "staff"
    staffRole: { type: mongoose.Schema.Types.ObjectId, ref: "Role" },
    lastLoginAt: { type: Date },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    // Staff only
    adminNote: { type: String, trim: true, default: "" },
    // Single token used before `sessions`; still accepted until it expires
    refreshToken: { type: String, select: false },
    // One entry per signed-in device
    sessions: {
      type: [
        {
          _id: false,
          tokenHash: { type: String, required: true },
          expiresAt: { type: Date, required: true },
        },
      ],
      select: false,
    },
    // SHA-256 of the emailed token, never the token itself
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    // Indicates if the user account is active (admin can set inactive to disable login)
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// Ensure either email or phone is provided
userSchema.pre("validate", function () {
  if (!this.email && !this.phone) {
    this.invalidate("email", "Either email or phone must be provided");
  }
});

userSchema.index({ role: 1, createdAt: -1 });

module.exports = mongoose.model("User", userSchema);
