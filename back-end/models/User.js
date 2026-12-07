import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  picture: {
    type: String,
    default: ""
  },
  hobbies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Hobby"
  }],
  joinedEvents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event"
  }],
  hostedEvents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event"
  }],
  profileHobbies: {
    type: [String],
    default: []
  },
  privacy: {
    type: String,
    enum: ["public", "private"],
    default: "public"
  },
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }]
})

const User = mongoose.model("User", userSchema)

export default User
