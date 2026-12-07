import express from "express"
import User from "../models/User.js"
import Hobby from "../models/Hobby.js"
import Event from "../models/Event.js"
import requireAuth from "../middleware/requireAuth.js"

const router = express.Router()

// Get the user's joined hobbies and events
router.get("/my-hobbies", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate("hobbies")
      .populate("joinedEvents")
      .populate("hostedEvents")

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({
      joinedHobbies: user.hobbies,
      upcomingEvents: user.joinedEvents,
      hosting: user.hostedEvents
    })
  } catch (error) {
    res.status(500).json({ error: "Unable to load My Hobbies" })
  }
})

 // Leave a hobby
router.post("/my-hobbies/:id/leave", requireAuth, async (req, res) => {
  try {
    const hobby = await Hobby.findOne({ id: Number(req.params.id) })

    if (!hobby) {
      return res.status(404).json({ error: "Hobby not found" })
    }

    const user = await User.findById(req.user.userId)

    if (!user || !user.hobbies.some(id => id.equals(hobby._id))) {
      return res.status(404).json({ error: "Joined hobby not found" })
    }

    user.hobbies.pull(hobby._id)
    await user.save()

    await Hobby.updateOne(
      { _id: hobby._id, members: { $gt: 0 } },
      { $inc: { members: -1 } }
    )

    res.json({ hobbyId: hobby.id, left: true })
  } catch (error) {
    res.status(500).json({ error: "Unable to leave hobby" })
  }
})

// Leave an event
router.post("/my-events/:id/leave", requireAuth, async (req, res) => {
  try {
    const event = await Event.findOne({ id: Number(req.params.id) })

    if (!event) {
      return res.status(404).json({ error: "Event not found" })
    }

    const user = await User.findById(req.user.userId)

    if (!user || !user.joinedEvents.some(id => id.equals(event._id))) {
      return res.status(404).json({ error: "Joined event not found" })
    }

    user.joinedEvents.pull(event._id)
    await user.save()

    await Event.updateOne(
      { _id: event._id, going: { $gt: 0 } },
      { $inc: { going: -1 } }
    )

    res.json({ eventId: event.id, left: true })
  } catch (error) {
    res.status(500).json({ error: "Unable to leave event" })
  }
})


 // Edit a hosted event
router.post("/my-events/:id/edit", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    const event = await Event.findOne({
      id: Number(req.params.id),
      _id: { $in: user.hostedEvents }
    })

    if (!event) {
      return res.status(404).json({ error: "Hosted event not found" })
    }

    const { title, day, time, location } = req.body

    if (
      typeof title !== "string" || !title.trim() ||
      typeof day !== "string" || !day.trim() ||
      typeof time !== "string" || !time.trim() ||
      typeof location !== "string" || !location.trim()
    ) {
      return res.status(400).json({ error: "Invalid event details" })
    }

    event.title = title.trim()
    event.day = day.trim()
    event.time = time.trim()
    event.location = location.trim()

    await event.save()

    res.json(event)
  } catch (error) {
    res.status(500).json({ error: "Unable to edit event" })
  }
})


// Delete a hosted event
router.post("/my-events/:id/delete", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    const event = await Event.findOne({
      id: Number(req.params.id),
      _id: { $in: user.hostedEvents }
    })

    if (!event) {
      return res.status(404).json({ error: "Hosted event not found" })
    }

    await Event.deleteOne({ _id: event._id })

    await User.updateMany(
      {},
      {
        $pull: {
          hostedEvents: event._id,
          joinedEvents: event._id
        }
      }
    )

    res.json({ eventId: event.id, deleted: true })
  } catch (error) {
    res.status(500).json({ error: "Unable to delete event" })
  }
})

export default router
