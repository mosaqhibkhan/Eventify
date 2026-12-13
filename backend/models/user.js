const mongoose = require("mongoose");

const ROLES = ["student", "business"];

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    password: { type: String, required: true },
    role: { type: String, enum: ROLES, required: true },
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Points are no longer stored on the user. They are derived from the user's
// position in each event's submissions array (see utils/rewards.js), so there is
// a single source of truth and no cross-document update that could drift.
// Existing documents may still carry a legacy "points" field; it is left untouched.

module.exports = mongoose.model("User", userSchema);
module.exports.ROLES = ROLES;
