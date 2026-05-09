const express = require("express");
const router = express.Router();
const Post = require("../models/Post");
const Place = require("../models/Place");
const { protect, optionalAuth } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

// GET /api/posts?lat=&lng=&radius=&filter=trending|new|hidden&vibe=
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { lat, lng, radius = 5000, filter = "new", vibe, placeId, userId, limit = 20, page = 1 } = req.query;

    let query = {};
    const now = new Date();

    // expire filter
    query.$or = [{ expiresAt: { $gt: now } }, { expiresAt: null }];

    if (userId) query.userId = userId;

    if (placeId) {
      query.placeId = placeId;
    } else if (lat && lng) {
      const radiusInRadians = parseInt(radius) / 6378100; // metres → radians
      query.location = {
        $geoWithin: {
          $centerSphere: [[parseFloat(lng), parseFloat(lat)], radiusInRadians],
        },
      };
    }

    if (vibe) query.vibes = vibe;

    let sortBy = { createdAt: -1 };
    if (filter === "trending") sortBy = { engagementScore: -1, createdAt: -1 };
    if (filter === "hidden") {
      query.likesCount = { $lt: 5 };
      sortBy = { createdAt: -1 };
    }

    const posts = await Post.find(query)
      .populate("userId", "username avatar")
      .populate("vibes")
      .populate("placeId", "name category")
      .sort(sortBy)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Post.countDocuments(query);

    res.json({ posts, total, page: parseInt(page), hasMore: total > parseInt(page) * parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts
router.post("/", protect, upload.array("images", 4), async (req, res) => {
  try {
    const { text, lat, lng, city, placeId, vibes, rating, pollQuestion, pollOptions, expiresIn } = req.body;
    if (!lat || !lng) return res.status(400).json({ message: "Location required" });

    const images = req.files ? req.files.map((f) => f.path) : [];

    let poll;
    if (pollQuestion && pollOptions) {
      const opts = JSON.parse(pollOptions);
      poll = {
        question: pollQuestion,
        options: opts.map((t) => ({ text: t, votes: [] })),
        expiresAt: new Date(Date.now() + 24 * 3600 * 1000),
      };
    }

    let expiresAt;
    if (expiresIn) expiresAt = new Date(Date.now() + parseInt(expiresIn) * 3600 * 1000);

    const post = await Post.create({
      userId: req.user._id,
      placeId: placeId || null,
      text,
      images,
      location: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
      city: city || "Delhi",
      vibes: vibes ? JSON.parse(vibes) : [],
      rating: rating ? parseFloat(rating) : undefined,
      poll,
      expiresAt,
      isVerifiedLocation: true,
    });

    if (placeId) {
      await Place.findByIdAndUpdate(placeId, { $inc: { postsCount: 1 } });
    }

    await post.populate([
      { path: "userId", select: "username avatar" },
      { path: "vibes" },
      { path: "placeId", select: "name category" },
    ]);

    // Socket emit
    req.app.get("io")?.emit("post_added", post);

    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/:id/like
router.post("/:id/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const liked = post.likes.includes(req.user._id);
    if (liked) {
      post.likes.pull(req.user._id);
      post.likesCount = Math.max(0, post.likesCount - 1);
    } else {
      post.likes.push(req.user._id);
      post.likesCount += 1;
    }
    post.calcEngagement();
    await post.save();

    res.json({ liked: !liked, likesCount: post.likesCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/:id/poll-vote
router.post("/:id/poll-vote", protect, async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post || !post.poll) return res.status(404).json({ message: "Post or poll not found" });
    if (post.poll.expiresAt && post.poll.expiresAt < new Date())
      return res.status(400).json({ message: "Poll expired" });

    // Remove existing vote
    post.poll.options.forEach((opt) => opt.votes.pull(req.user._id));
    // Add new vote
    post.poll.options[optionIndex].votes.push(req.user._id);
    await post.save();

    res.json(post.poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/:id/vibe-vote
router.post("/:id/vibe-vote", protect, async (req, res) => {
  try {
    const { vibeId, type } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.vibeVotes = post.vibeVotes.filter(
      (v) => !(v.vibeId.toString() === vibeId && v.userId.toString() === req.user._id.toString())
    );
    post.vibeVotes.push({ vibeId, userId: req.user._id, type });
    await post.save();

    req.app.get("io")?.emit("vibe_updated", { postId: post._id, vibeId, type });
    res.json({ message: "Voted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/posts/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not your post" });

    // Decrement place post count
    if (post.placeId) {
      const Place = require("../models/Place");
      await Place.findByIdAndUpdate(post.placeId, { $inc: { postsCount: -1 } });
    }

    // Delete associated comments
    const Comment = require("../models/Comment");
    await Comment.deleteMany({ postId: post._id });

    await post.deleteOne();

    req.app.get("io")?.emit("post_deleted", { postId: post._id });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
