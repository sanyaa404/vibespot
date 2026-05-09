const mongoose = require("mongoose");

const pollOptionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  votes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
});

const postSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    placeId: { type: mongoose.Schema.Types.ObjectId, ref: "Place" },
    text: { type: String, maxlength: 500 },
    images: [{ type: String }],
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    city: { type: String, default: "Delhi" },
    vibes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Vibe" }],
    vibeVotes: [
      {
        vibeId: { type: mongoose.Schema.Types.ObjectId, ref: "Vibe" },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        type: { type: String, enum: ["up", "down"] },
      },
    ],
    rating: { type: Number, min: 1, max: 5 },
    poll: {
      question: { type: String },
      options: [pollOptionSchema],
      expiresAt: { type: Date },
    },
    expiresAt: { type: Date }, // ephemeral posts
    likesCount: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    commentsCount: { type: Number, default: 0 },
    isVerifiedLocation: { type: Boolean, default: false },
    engagementScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

postSchema.index({ location: "2dsphere" });
postSchema.index({ city: 1, createdAt: -1 });
postSchema.index({ placeId: 1, createdAt: -1 });
postSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Ranking score: recency + engagement
postSchema.methods.calcEngagement = function () {
  const hoursOld = (Date.now() - this.createdAt) / 3600000;
  const decay = Math.exp(-hoursOld / 24);
  this.engagementScore = (this.likesCount * 2 + this.commentsCount * 3) * decay;
  return this.engagementScore;
};

module.exports = mongoose.model("Post", postSchema);
