import express from "express"
import Event from "../models/Event.js"

const router = express.Router()

router.get("/events", async (req, res) => {
  try {
    const events = await Event.find()
      .select("-_id -__v")
      .sort({ id: 1 })

    res.json(events)
  } catch (error) {
    console.error("Failed to fetch map events:", error)
    res.status(500).json({
      error: "Unable to load events"
    })
  }
})

export default router
