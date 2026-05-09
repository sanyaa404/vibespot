const express = require("express");
const router = express.Router();
const Vibe = require("../models/Vibe");

const DEFAULT_VIBES = [
  { name: "overrated", emoji: "🙄", color: "#fca5a5", category: "mood" },
  { name: "hidden gem", emoji: "💎", color: "#a5f3fc", category: "mood" },
  { name: "date spot", emoji: "💕", color: "#f9a8d4", category: "social" },
  { name: "study-friendly", emoji: "📚", color: "#bbf7d0", category: "work" },
  { name: "loud & lively", emoji: "🎉", color: "#fde68a", category: "social" },
  { name: "chill vibes", emoji: "😌", color: "#c7d2fe", category: "mood" },
  { name: "cheap eats", emoji: "💸", color: "#fed7aa", category: "price" },
  { name: "splurge-worthy", emoji: "🤑", color: "#d9f99d", category: "price" },
  { name: "insta-worthy", emoji: "📸", color: "#e9d5ff", category: "mood" },
  { name: "pet-friendly", emoji: "🐾", color: "#bfdbfe", category: "social" },
  { name: "late night", emoji: "🌙", color: "#1e1b4b", category: "mood" },
  { name: "quick bite", emoji: "⚡", color: "#fef08a", category: "food" },
];

// GET /api/vibes — list all
router.get("/", async (req, res) => {
  try {
    let vibes = await Vibe.find();
    if (vibes.length === 0) {
      vibes = await Vibe.insertMany(DEFAULT_VIBES);
    }
    res.json(vibes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/vibes/seed — seed defaults
router.post("/seed", async (req, res) => {
  try {
    await Vibe.deleteMany({});
    const vibes = await Vibe.insertMany(DEFAULT_VIBES);
    res.json({ message: "Seeded", count: vibes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
