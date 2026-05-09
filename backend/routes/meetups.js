const express = require("express");
const router = express.Router();
const Meetup = require("../models/Meetup");
const { protect, optionalAuth } = require("../middleware/auth");

// GET /api/meetups/nearby?lat=&lng=&radius=
router.get("/nearby", optionalAuth, async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query;
    if (!lat || !lng) return res.status(400).json({ message: "lat/lng required" });

    const radiusInRadians = parseInt(radius) / 6378100;
    const meetups = await Meetup.find({
      location: {
        $geoWithin: {
          $centerSphere: [[parseFloat(lng), parseFloat(lat)], radiusInRadians],
        },
      },
      status: "active",
      expiresAt: { $gt: new Date() },
    })
      .populate("creatorId", "username avatar")
      .populate("participants", "username avatar")
      .populate("vibes")
      .limit(30);

    res.json(meetups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/meetups
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, lat, lng, address, time, maxParticipants, vibes, expiresInHours = 6 } = req.body;
    if (!title || !lat || !lng || !time) return res.status(400).json({ message: "title, lat, lng, time required" });

    const meetup = await Meetup.create({
      creatorId: req.user._id,
      title,
      description,
      location: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
      address,
      time: new Date(time),
      expiresAt: new Date(Date.now() + parseInt(expiresInHours) * 3600 * 1000),
      maxParticipants: maxParticipants || 20,
      participants: [req.user._id],
      vibes: vibes || [],
    });

    await meetup.populate([
      { path: "creatorId", select: "username avatar" },
      { path: "participants", select: "username avatar" },
      { path: "vibes" },
    ]);

    req.app.get("io")?.emit("new_meetup", meetup);
    res.status(201).json(meetup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/meetups/:id/join
router.post("/:id/join", protect, async (req, res) => {
  try {
    const meetup = await Meetup.findById(req.params.id);
    if (!meetup) return res.status(404).json({ message: "Meetup not found" });
    if (meetup.participants.length >= meetup.maxParticipants)
      return res.status(400).json({ message: "Meetup full" });

    if (!meetup.participants.includes(req.user._id)) {
      meetup.participants.push(req.user._id);
      await meetup.save();
    }

    const updated = await Meetup.findById(meetup._id)
      .populate("creatorId", "username avatar")
      .populate("participants", "username avatar");

    req.app.get("io")?.emit("meetup_updated", updated);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
