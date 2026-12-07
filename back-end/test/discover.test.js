import "dotenv/config"
import { expect } from "chai"
import request from "supertest"
import mongoose from "mongoose"
import app from "../app.js"
import Hobby from "../models/Hobby.js"
import Event from "../models/Event.js"
import hobbies from "../data/hobbies.js"
import events from "../data/events.js"

describe("Discover routes", function () {
  this.timeout(10000)

  // connecting to a separate test database and fill it with the starting data
  before(async () => {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: "hobbyhub_test" })
    await Hobby.deleteMany({})
    await Event.deleteMany({})
    await Hobby.insertMany(hobbies)
    await Event.insertMany(events)
  })

  after(async () => {
    await mongoose.disconnect()
  })
  describe("GET /api/hobbies", () => {
    it("returns a list of hobbies", async () => {
      const res = await request(app).get("/api/hobbies")
      expect(res.status).to.equal(200)
      expect(res.body).to.be.an("array")
      expect(res.body.length).to.be.greaterThan(0)
      expect(res.body[0]).to.have.property("name")
    })
  })

  describe("GET /api/hobbies/:id", () => {
    it("returns one hobby when the id exists", async () => {
      const res = await request(app).get("/api/hobbies/1")
      expect(res.status).to.equal(200)
      expect(res.body.id).to.equal(1)
      expect(res.body.name).to.equal("Bouldering")
    })

    it("returns 404 when the hobby does not exist", async () => {
      const res = await request(app).get("/api/hobbies/999")
      expect(res.status).to.equal(404)
      expect(res.body.error).to.equal("Hobby not found")
    })
  })

  describe("GET /api/hobbies/:id/events", () => {
    it("returns only events for that hobby", async () => {
      const res = await request(app).get("/api/hobbies/1/events")
      expect(res.status).to.equal(200)
      expect(res.body).to.be.an("array")
      res.body.forEach(event => {
        expect(event.hobbyId).to.equal(1)
      })
    })
  })

  describe("GET /api/events/:id", () => {
    it("returns one event when the id exists", async () => {
      const res = await request(app).get("/api/events/2")
      expect(res.status).to.equal(200)
      expect(res.body.id).to.equal(2)
      expect(res.body.title).to.equal("Sunday Outdoor Climb")
    })

    it("returns 404 when the event does not exist", async () => {
      const res = await request(app).get("/api/events/999")
      expect(res.status).to.equal(404)
      expect(res.body.error).to.equal("Event not found")
    })
  })

    describe("POST /api/hobbies/:id/join", () => {
    it("adds one member and saves it", async () => {
      const res = await request(app).post("/api/hobbies/1/join")
      expect(res.status).to.equal(200)
      expect(res.body.joined).to.equal(true)
      expect(res.body.members).to.equal(153)

      const saved = await request(app).get("/api/hobbies/1")
      expect(saved.body.members).to.equal(153)
    })

    it("returns 404 when joining a hobby that does not exist", async () => {
      const res = await request(app).post("/api/hobbies/999/join")
      expect(res.status).to.equal(404)
    })
  })

  describe("POST /api/events/:id/join", () => {
    it("adds one to going and saves it", async () => {
      const res = await request(app).post("/api/events/3/join")
      expect(res.status).to.equal(200)
      expect(res.body.joined).to.equal(true)
      expect(res.body.going).to.equal(6)

      const saved = await request(app).get("/api/events/3")
      expect(saved.body.going).to.equal(6)
    })

    it("returns 409 when the event is full", async () => {
      await Event.updateOne({ id: 4 }, { going: 15 })
      const res = await request(app).post("/api/events/4/join")
      expect(res.status).to.equal(409)
      expect(res.body.error).to.equal("Event is full")
    })

    it("returns 404 when joining an event that does not exist", async () => {
      const res = await request(app).post("/api/events/999/join")
      expect(res.status).to.equal(404)
    })
  })

  describe("id validation", () => {
    it("returns 400 when the id is not a number", async () => {
      const res = await request(app).get("/api/hobbies/abc")
      expect(res.status).to.equal(400)
      expect(res.body.error).to.equal("id must be a positive whole number")
    })

    it("returns 400 when joining with an invalid id", async () => {
      const res = await request(app).post("/api/events/-1/join")
      expect(res.status).to.equal(400)
    })
  })
})