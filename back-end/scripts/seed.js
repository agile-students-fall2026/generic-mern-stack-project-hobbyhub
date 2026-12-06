import "dotenv/config"
import mongoose from "mongoose"
import Hobby from "../models/Hobby.js"
import Event from "../models/Event.js"
import hobbies from "../data/hobbies.js"
import events from "../data/events.js"

const seed = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing")
    }

    await mongoose.connect(process.env.MONGODB_URI)

    await Hobby.deleteMany({})
    await Event.deleteMany({})
    await Hobby.insertMany(hobbies)
    await Event.insertMany(events)

    console.log(`Seeded ${hobbies.length} hobbies and ${events.length} events`)
  } catch (error) {
    console.error("Seeding failed:", error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seed()