import { expect } from "chai"
import User from "../models/User.js"

describe("User model tests", () => {
  const validUser = {
    username: "sally123",
    email: "sally@example.com",
    passwordHash: "hashedPassword123",
    name: "Sally"
  }

  it("accepts a valid user", async () => {
    const user = new User(validUser)
    const error = await user.validate().catch(err => err)
    expect(error).to.equal(undefined)
  })

  it("rejects a user without a username", async () => {
    const user = new User({ ...validUser, username: undefined })
    const error = await user.validate().catch(err => err)
    expect(error.errors.username).to.exist
  })

  it("rejects a user without an email", async () => {
    const user = new User({ ...validUser, email: undefined })
    const error = await user.validate().catch(err => err)
    expect(error.errors.email).to.exist
  })

  it("rejects a user without a password hash", async () => {
    const user = new User({ ...validUser, passwordHash: undefined })
    const error = await user.validate().catch(err => err)
    expect(error.errors.passwordHash).to.exist
  })

  it("rejects a user without a name", async () => {
    const user = new User({ ...validUser, name: undefined })
    const error = await user.validate().catch(err => err)
    expect(error.errors.name).to.exist
  })

  it("defaults privacy to public", () => {
    const user = new User(validUser)
    expect(user.privacy).to.equal("public")
  })

  it("rejects invalid privacy settings", async () => {
    const user = new User({ ...validUser, privacy: "friends-only" })
    const error = await user.validate().catch(err => err)
    expect(error.errors.privacy).to.exist
  })

  it("normalizes email addresses", () => {
    const user = new User({
      ...validUser,
      email: "  SALLY@EXAMPLE.COM  "
    })
    expect(user.email).to.equal("sally@example.com")
  })

  it("starts with empty hobbies and following lists", () => {
    const user = new User(validUser)
    expect(user.hobbies).to.deep.equal([])
    expect(user.following).to.deep.equal([])
  })
})
