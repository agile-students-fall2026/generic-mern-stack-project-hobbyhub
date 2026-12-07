import express from "express"
import posts from "../data/posts.js"

const router = express.Router()

router.get("/", (req, res) => {
  res.json(posts)
})

router.post("/", (req, res) => {
  const { username, caption, image, linkedEvent } = req.body

  if (typeof username !== "string" || username.trim() === "") {
  return res.status(400).json({
    error: "Username is required"
  })
}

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

  const newPost = {
    id: Date.now(),
    username,
    caption,
    image,
    time: "Just now",
    liked: false
  }

  res.status(201).json(newPost)
})

export default router