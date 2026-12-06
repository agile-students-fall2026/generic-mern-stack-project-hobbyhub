import express from "express"
import hobbies from "../data/hobbies.js"
import events from "../data/events.js"
import Hobby from "../models/Hobby.js"
import Event from "../models/Event.js"

const router = express.Router()

// all hobbies (Discover page)
router.get("/hobbies", async (req, res) => {
  const allHobbies = await Hobby.find().select("-_id -__v").sort({ id: 1 })
  res.json(allHobbies)
})

// one hobby (HobbyDetail page)
router.get("/hobbies/:id", async (req, res) => {
  const hobby = await Hobby.findOne({ id: Number(req.params.id) }).select("-_id -__v")
  if (!hobby) {
    return res.status(404).json({ error: "Hobby not found" })
  }
  res.json(hobby)
})

// events for one hobby (HobbyDetail page)
router.get("/hobbies/:id/events", async (req, res) => {
  const hobbyEvents = await Event.find({ hobbyId: Number(req.params.id) }).select("-_id -__v").sort({ id: 1 })
  res.json(hobbyEvents)
})

// one event (EventDetail page)
router.get("/events/:id", async (req, res) => {
  const event = await Event.findOne({ id: Number(req.params.id) }).select("-_id -__v")
  if (!event) {
    return res.status(404).json({ error: "Event not found" })
  }
  res.json(event)
})

// join a hobby (Join buttons) - not saved anywhere until we add a database
router.post("/hobbies/:id/join", (req, res) => {
  const hobby = hobbies.find(item => item.id === Number(req.params.id))
  if (!hobby) {
    return res.status(404).json({ error: "Hobby not found" })
  }
  res.json({ hobbyId: hobby.id, joined: true })
})

// join an event (Join button) - not saved anywhere until we add a database
router.post("/events/:id/join", (req, res) => {
  const event = events.find(item => item.id === Number(req.params.id))
  if (!event) {
    return res.status(404).json({ error: "Event not found" })
  }
  res.json({ eventId: event.id, joined: true })
})

export default router