import { expect } from "chai"
import Hobby from "../models/Hobby.js"
import Event from "../models/Event.js"

describe("Discover model tests", () => {
  it("accepts a valid hobby", async () => {
    const hobby = new Hobby({ id: 1, name: "Bouldering", category: "Outdoors" })
    const error = await hobby.validate().catch(err => err)
    expect(error).to.equal(undefined)
  })

  it("rejects a hobby without a name", async () => {
    const hobby = new Hobby({ id: 1, category: "Outdoors" })
    const error = await hobby.validate().catch(err => err)
    expect(error.errors.name).to.exist
  })

  it("rejects a hobby with an unknown category", async () => {
    const hobby = new Hobby({ id: 1, name: "Bouldering", category: "Cooking" })
    const error = await hobby.validate().catch(err => err)
    expect(error.errors.category).to.exist
  })

  it("rejects an event without a title", async () => {
    const event = new Event({ id: 1, hobbyId: 1, hobby: "Bouldering", host: "Maya Chen", day: "Sat", time: "10 AM", location: "Brooklyn Boulders", capacity: 20 })
    const error = await event.validate().catch(err => err)
    expect(error.errors.title).to.exist
  })
})