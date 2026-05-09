const mongoose = require("mongoose");

const vibeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  emoji: { type: String, default: "✨" },
  color: { type: String, default: "#e2e8f0" },
  category: {
    type: String,
    enum: ["mood", "food", "social", "work", "price"],
    default: "mood",
  },
});

module.exports = mongoose.model("Vibe", vibeSchema);
