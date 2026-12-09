import express from "express"
import Post from "../models/Post.js"
import User from "../models/User.js"
import requireAuth from "../middleware/requireAuth.js"

const router = express.Router()

function formatPost(post) {
  return {
    ...post.toObject(),
    id: post._id.toString(),
    time: post.createdAt.toLocaleString()
  }
}

router.get("/", async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 })

    res.json(posts.map(formatPost))
  } catch (error) {
    res.status(500).json({
      error: "Error loading posts"
    })
  }
})

router.post("/", requireAuth, async (req, res) => {
  const { caption, image, linkedEvent } = req.body || {}

  if (typeof caption !== "string" || caption.trim() === "") {
    return res.status(400).json({
      error: "Caption is required"
    })
  }

  if (image !== undefined && typeof image !== "string") {
    return res.status(400).json({
      error: "Invalid image"
    })
  }

  if (
    linkedEvent !== undefined &&
    linkedEvent !== null &&
    typeof linkedEvent !== "string"
  ) {
    return res.status(400).json({
      error: "Invalid linked event"
    })
  }

  try {
    const user = await User.findById(req.user.userId)

    if (!user) {
      return res.status(401).json({
        error: "User not found"
      })
    }

    const newPost = new Post({
      username: user.username,
      caption: caption.trim(),
      image: image || "",
      linkedEvent: linkedEvent || null,
      liked: false
    })

    await newPost.save()

    res.status(201).json(formatPost(newPost))
  } catch (error) {
    res.status(500).json({
      error: "Error creating post"
    })
  }
})

router.post("/:id/comments", requireAuth, async (req, res) => {
  const { text } = req.body || {}

  if (typeof text !== "string" || text.trim() === "") {
    return res.status(400).json({
      error: "Comment is required"
    })
  }

  if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
    return res.status(400).json({
      error: "Invalid post ID"
    })
  }

  try {
    const user = await User.findById(req.user.userId)

    if (!user) {
      return res.status(401).json({
        error: "User not found"
      })
    }

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          comments: {
            username: user.username,
            text: text.trim()
          }
        }
      },
      { new: true, runValidators: true }
    )

    if (!post) {
      return res.status(404).json({
        error: "Post not found"
      })
    }

    res.status(201).json(post.comments)
  } catch (error) {
    res.status(500).json({
      error: "Error adding comment"
    })
  }
})

export default router