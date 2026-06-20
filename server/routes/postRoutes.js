const express = require("express");
const Post = require("../models/Post");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();
module.exports = router;


// =======================
// CREATE POST
// =======================
router.post("/create", auth, upload.single("image"), async (req, res) => {
  try {
    const { caption } = req.body;

const newPost = new Post({
  userId: req.user.id,
  caption,
  image: req.file ? req.file.filename : ""
});

    await newPost.save();

    res.status(201).json({
      message: "Post created successfully",
      post: newPost
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
});


// =======================
// GET ALL POSTS (FEED)
// =======================
router.get("/all", async (req, res) => {
  try {
    const posts = await Post.find()
  .populate("userId", "username profilePic")
  .populate("comments.userId", "username")
  .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
});


// =======================
// LIKE / UNLIKE POST
// =======================
router.post("/like/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const alreadyLiked = post.likes.includes(req.user.id);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (userId) => userId.toString() !== req.user.id
      );
    } else {
      post.likes.push(req.user.id);
    }

    await post.save();

    res.status(200).json({
      message: "Success",
      likes: post.likes.length
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
});
router.post("/comment/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    post.comments.push({
      userId: req.user.id,
      text: req.body.text
    });

    await post.save();

    res.json({ message: "Comment added" });

  } catch (error) {
    res.status(500).json({ error });
  }
});

router.delete("/delete/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Post.findByIdAndDelete(req.params.id);

    res.json({ message: "Post deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});
router.get("/user/:id", async (req, res) => {
  try {
    const posts = await Post.find({
      userId: req.params.id
    }).sort({ createdAt: -1 });

    res.json(posts);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});
module.exports = router;