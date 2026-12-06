import { expect } from "chai"
import Post from "../models/Post.js"

describe("Post model tests", () => {

  it("should create a valid post", () => {
    const post = new Post({
      username: "testuser",
      caption: "Testing a post"
    })

    expect(post.validateSync()).to.equal(undefined)
  })

  it("should require a username", () => {
    const post = new Post({
      caption: "Testing a post"
    })

    expect(post.validateSync().errors.username).to.exist
  })

  it("should require a caption", () => {
    const post = new Post({
      username: "testuser"
    })

    expect(post.validateSync().errors.caption).to.exist
  })

  it("should set liked to false by default", () => {
    const post = new Post({
      username: "testuser",
      caption: "Testing a post"
    })

    expect(post.liked).to.equal(false)
  })

  it("should allow a post without a linked event", () => {
    const post = new Post({
      username: "testuser",
      caption: "Testing a post"
    })

    expect(post.linkedEvent).to.equal(null)
  })

})