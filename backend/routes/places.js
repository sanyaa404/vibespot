const express = require("express");
const router = express.Router();
const Place = require("../models/Place");
const Post = require("../models/Post");
const { protect, optionalAuth } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

// GET /api/places/nearby?lat=&lng=&radius=5000&category=&vibe=
router.get("/nearby", optionalAuth, async (req, res) => {
  try {
    const { lat, lng, radius = 5000, category, vibe, limit = 20, page = 1 } = req.query;
    if (!lat || !lng) return res.status(400).json({ message: "lat/lng required" });

    const radiusInRadians = parseInt(radius) / 6378100;
    const filter = {
      location: {
        $geoWithin: {
          $centerSphere: [[parseFloat(lng), parseFloat(lat)], radiusInRadians],
        },
      },
    };
    if (category) filter.category = category;
    if (vibe) filter.vibes = vibe;

    const places = await Place.find(filter)
      .populate("vibes")
      .populate("createdBy", "username avatar")
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json(places);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/places/:id
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const place = await Place.findById(req.params.id)
      .populate("vibes")
      .populate("createdBy", "username avatar");
    if (!place) return res.status(404).json({ message: "Place not found" });
    res.json(place);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/places — create a place
router.post("/", protect, upload.array("images", 6), async (req, res) => {
  try {
    const { name, description, lat, lng, address, city, category, vibes } = req.body;
    if (!name || !lat || !lng) return res.status(400).json({ message: "name, lat, lng required" });

    const images = req.files ? req.files.map((f) => f.path) : [];

    const place = await Place.create({
      name,
      description,
      images,
      location: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
      address,
      city: city || "Delhi",
      category: category || "cafe",
      vibes: vibes ? JSON.parse(vibes) : [],
      createdBy: req.user._id,
    });

    const populated = await place.populate("vibes");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/places/:id/rate
router.post("/:id/rate", protect, async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: "Rating must be 1-5" });

    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });

    place.ratingSum += parseFloat(rating);
    place.ratingCount += 1;
    place.overallRating = place.ratingSum / place.ratingCount;
    await place.save();

    res.json({ overallRating: place.overallRating, ratingCount: place.ratingCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/places/:id/vibes/:vibeId — add vibe to place
router.post("/:id/vibes/:vibeId", protect, async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });

    if (!place.vibes.includes(req.params.vibeId)) {
      place.vibes.push(req.params.vibeId);
    }

    const count = place.vibeCounts.get(req.params.vibeId) || 0;
    place.vibeCounts.set(req.params.vibeId, count + 1);
    await place.save();

    const updated = await Place.findById(place._id).populate("vibes");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/places/:id/posts
router.get("/:id/posts", optionalAuth, async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const posts = await Post.find({ placeId: req.params.id })
      .populate("userId", "username avatar")
      .populate("vibes")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
