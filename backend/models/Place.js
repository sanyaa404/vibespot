const mongoose = require("mongoose");

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, maxlength: 500 },
    images: [{ type: String }],
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    address: { type: String },
    city: { type: String, default: "Delhi" },
    category: {
      type: String,
      enum: ["cafe", "restaurant", "bar", "park", "market", "gym", "library", "other"],
      default: "cafe",
    },
    vibes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Vibe" }],
    vibeCounts: { type: Map, of: Number, default: {} },
    overallRating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    ratingSum: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    postsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

placeSchema.index({ location: "2dsphere" });
placeSchema.index({ city: 1 });
placeSchema.index({ category: 1 });

module.exports = mongoose.model("Place", placeSchema);
