const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    // The business account that created the offer. Legacy offers created before
    // authentication existed have no owner and keep this field unset.
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    businessName: { type: String, required: true, trim: true, maxlength: 100 },
    offerDetails: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

offerSchema.index({ event: 1, createdAt: -1 });
offerSchema.index({ business: 1, createdAt: -1 });

module.exports = mongoose.model("Offer", offerSchema);
