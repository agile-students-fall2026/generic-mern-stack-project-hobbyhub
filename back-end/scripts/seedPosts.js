import "dotenv/config"
import mongoose from "mongoose"
import Post from "../models/Post.js"
import posts from "../data/posts.js"

async function seedPosts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)

    for (const post of posts) {
      await Post.updateOne(
        {
          username: post.username,
          caption: post.caption
        },
        {
          $setOnInsert: {
            image: post.image,
            liked: false
          }
        },
        { upsert: true }
      )
    }

    console.log("Posts seeded successfully")
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seedPosts()