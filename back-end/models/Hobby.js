import mongoose from "mongoose"

const hobbySchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ["Outdoors", "Arts", "Music", "Sport"]
  },
  members: {
    type: Number,
    default: 0,
    min: 0
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    default: ""
  }
})

const Hobby = mongoose.model("Hobby", hobbySchema)

export default Hobby