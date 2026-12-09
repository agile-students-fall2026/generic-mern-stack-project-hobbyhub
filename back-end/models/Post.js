import mongoose from "mongoose"

const postSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true
  },
  caption: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: ""
  },
  linkedEvent: {
    type: String,
    default: null
  },

  liked: {
  type: Boolean,
  default: false
},
comments: [{
  username: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}]

}, { timestamps: true })

const Post = mongoose.model("Post", postSchema)

export default Post