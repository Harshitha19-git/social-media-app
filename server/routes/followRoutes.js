const express = require("express");
const router = express.Router();

const Follow = require("../models/Follow");
const auth = require("../middleware/auth");


// FOLLOW USER
router.post("/follow/:userId", auth, async (req, res) => {
  try {

    const existing = await Follow.findOne({
      follower: req.user.id,
      following: req.params.userId
    });

    if (existing) {
      return res.status(400).json({
        message: "Already following"
      });
    }

    const follow = await Follow.create({
      follower: req.user.id,
      following: req.params.userId
    });

    res.json({
      message: "User followed successfully",
      follow
    });

  } catch (error) {
    res.status(500).json({
      message: "Server Error"
    });
  }
});


// UNFOLLOW USER
router.delete("/unfollow/:userId", auth, async (req, res) => {
  try {

    await Follow.findOneAndDelete({
      follower: req.user.id,
      following: req.params.userId
    });

    res.json({
      message: "User unfollowed successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Server Error"
    });
  }
});


// GET FOLLOWERS COUNT
router.get("/followers/:userId", async (req, res) => {

  const count = await Follow.countDocuments({
    following: req.params.userId
  });

  res.json({
    followers: count
  });
});


// GET FOLLOWING COUNT
router.get("/following/:userId", async (req, res) => {

  const count = await Follow.countDocuments({
    follower: req.params.userId
  });

  res.json({
    following: count
  });
});

module.exports = router;