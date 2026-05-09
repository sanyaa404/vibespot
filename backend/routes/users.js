const express = require("express");
const router  = express.Router();
const User    = require("../models/User");
const Follow  = require("../models/Follow");
const Post    = require("../models/Post");
const { protect, optionalAuth } = require("../middleware/auth");

// GET /api/users/:id — public profile
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -refreshToken -email");
    if (!user) return res.status(404).json({ message: "User not found" });

    let isFollowing = false;
    if (req.user) {
      isFollowing = !!(await Follow.findOne({ follower: req.user._id, following: user._id }));
    }

    res.json({ user, isFollowing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users/:id/follow  — toggle follow/unfollow
router.post("/:id/follow", protect, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (targetId === req.user._id.toString())
      return res.status(400).json({ message: "Cannot follow yourself" });

    const existing = await Follow.findOne({ follower: req.user._id, following: targetId });

    if (existing) {
      // Unfollow
      await existing.deleteOne();
      await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: -1 } });
      await User.findByIdAndUpdate(targetId,      { $inc: { followersCount: -1 } });
      return res.json({ following: false });
    } else {
      // Follow
      await Follow.create({ follower: req.user._id, following: targetId });
      await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: 1 } });
      await User.findByIdAndUpdate(targetId,      { $inc: { followersCount: 1 } });
      return res.json({ following: true });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/:id/followers
router.get("/:id/followers", optionalAuth, async (req, res) => {
  try {
    const follows = await Follow.find({ following: req.params.id })
      .populate("follower", "username avatar")
      .limit(50);
    res.json(follows.map(f => f.follower));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/:id/following
router.get("/:id/following", optionalAuth, async (req, res) => {
  try {
    const follows = await Follow.find({ follower: req.params.id })
      .populate("following", "username avatar")
      .limit(50);
    res.json(follows.map(f => f.following));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
