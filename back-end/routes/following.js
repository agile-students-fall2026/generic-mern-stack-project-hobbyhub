import express from "express"
import Post from "../models/Post.js"
import User from "../models/User.js"
import requireAuth from "../middleware/requireAuth.js"

const router = express.Router()

router.get("/", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate("following", "username")

    if (!user) {
      return res.status(401).json({
        error: "User not found"
      })
    }

    const usernames = user.following.map(
      (person) => person.username
    )

    const posts = await Post.find({
      username: { $in: usernames }
    }).sort({ createdAt: -1 })

    const formattedPosts = posts.map((post) => ({
      ...post.toObject(),
      id: post._id.toString(),
      time: post.createdAt.toLocaleString()
    }))

    const updates = posts.slice(0, 5).map((post) => ({
      id: post._id.toString(),
      username: post.username,
      message: post.caption
    }))

    res.json({
      updates: updates,
      posts: formattedPosts
    })
  } catch (error) {
    res.status(500).json({
      error: "Error loading following"
    })
  }
})

export default router