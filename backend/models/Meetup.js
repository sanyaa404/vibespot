const mongoose = require("mongoose");

const meetupSchema = new mongoose.Schema(
  {
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, maxlength: 100 },
    description: { type: String, maxlength: 300 },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    address: { type: String },
    time: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    maxParticipants: { type: Number, default: 20 },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    vibes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Vibe" }],
    status: { type: String, enum: ["active", "cancelled", "completed"], default: "active" },
  },
  { timestamps: true }
);

meetupSchema.index({ location: "2dsphere" });
meetupSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Meetup", meetupSchema);
