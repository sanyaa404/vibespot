const express = require("express");
const router  = express.Router({ mergeParams: true }); // gets :postId from parent
const Comment = require("../models/Comment");
const Post    = require("../models/Post");
const { protect } = require("../middleware/auth");

// GET /api/posts/:postId/comments
router.get("/", async (req, res) => {
  try {
    const comments = await Comment.find({ postId: req.params.postId })
      .populate("userId", "username avatar")
      .sort({ createdAt: 1 })
      .limit(100);
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/:postId/comments
router.post("/", protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });

    const comment = await Comment.create({
      postId: req.params.postId,
      userId: req.user._id,
      text:   text.trim(),
    });

    await Post.findByIdAndUpdate(req.params.postId, { $inc: { commentsCount: 1 } });

    const populated = await comment.populate("userId", "username avatar");

    // emit to socket
    req.app.get("io")?.emit("new_comment", { postId: req.params.postId, comment: populated });

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/posts/:postId/comments/:commentId
router.delete("/:commentId", protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Not found" });
    if (comment.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not your comment" });

    await comment.deleteOne();
    await Post.findByIdAndUpdate(req.params.postId, { $inc: { commentsCount: -1 } });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
