import express from "express"
import { param, validationResult } from "express-validator"
import Hobby from "../models/Hobby.js"
import Event from "../models/Event.js"
import User from "../models/User.js"
import requireAuth from "../middleware/requireAuth.js"

const router = express.Router()

// checks that :id is a positive whole number before the route runs
const validateId = [
  param("id").isInt({ min: 1 }).withMessage("id must be a positive whole number"),
  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg })
    }
    next()
  }
]

// all hobbies (Discover page)
router.get("/hobbies", async (req, res) => {
  const allHobbies = await Hobby.find().select("-_id -__v").sort({ id: 1 })
  res.json(allHobbies)
})

// one hobby (HobbyDetail page)
router.get("/hobbies/:id", validateId, async (req, res) => {
  const hobby = await Hobby.findOne({ id: Number(req.params.id) }).select("-_id -__v")
  if (!hobby) {
    return res.status(404).json({ error: "Hobby not found" })
  }
  res.json(hobby)
})

// events for one hobby (HobbyDetail page)
router.get("/hobbies/:id/events", validateId, async (req, res) => {
  const hobbyEvents = await Event.find({ hobbyId: Number(req.params.id) }).select("-_id -__v").sort({ id: 1 })
  res.json(hobbyEvents)
})

// one event (EventDetail page)
router.get("/events/:id", validateId, async (req, res) => {
  const event = await Event.findOne({ id: Number(req.params.id) }).select("-_id -__v")
  if (!event) {
    return res.status(404).json({ error: "Event not found" })
  }
  res.json(event)
})

// join a hobby (Join buttons) - saves the hobby to the logged-in user
router.post("/hobbies/:id/join", validateId, requireAuth, async (req, res) => {
  const hobby = await Hobby.findOne({ id: Number(req.params.id) })
  if (!hobby) {
    return res.status(404).json({ error: "Hobby not found" })
  }

  const user = await User.findById(req.user.userId)
  if (!user) {
    return res.status(404).json({ error: "User not found" })
  }

  // only count the join once, even if the button is clicked again
  const alreadyJoined = user.hobbies.some(hobbyId => hobbyId.equals(hobby._id))
  if (!alreadyJoined) {
    user.hobbies.push(hobby._id)
    await user.save()
    hobby.members += 1
    await hobby.save()
  }

  res.json({ hobbyId: hobby.id, joined: true, members: hobby.members })
})

// join an event (Join button) - saves the event to the logged-in user if there is space
router.post("/events/:id/join", validateId, requireAuth, async (req, res) => {
  const event = await Event.findOne({ id: Number(req.params.id) })
  if (!event) {
    return res.status(404).json({ error: "Event not found" })
  }

  const user = await User.findById(req.user.userId)
  if (!user) {
    return res.status(404).json({ error: "User not found" })
  }

  const alreadyJoined = user.joinedEvents.some(eventId => eventId.equals(event._id))
  if (!alreadyJoined) {
    if (event.going >= event.capacity) {
      return res.status(409).json({ error: "Event is full" })
    }
    user.joinedEvents.push(event._id)
    await user.save()
    event.going += 1
    await event.save()
  }

  res.json({ eventId: event.id, joined: true, going: event.going })
})

export default router