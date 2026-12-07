
import { expect } from "chai"
import mongoose from "mongoose"
import Chat from "../models/Chat.js"
import Message from "../models/Message.js"

describe("Chat and Message models", () => {
    const userId1 = new mongoose.Types.ObjectId()
    const userId2 = new mongoose.Types.ObjectId()
    const chatId = new mongoose.Types.ObjectId()

    it("accepts a valid chat", async () => {
        const chat = new Chat({
            participants: [userId1, userId2]
        })
        const error = await chat.validate().catch(err => err)
        expect(error).to.equal(undefined)
    })

    it("rejects a chat without participants", async () => {
        const chat = new Chat({
            participants: []
        })
        const error = await chat.validate().catch(err => err)
        expect(error.errors.participants).to.exist
    })

    it("rejects a chat with only one participant", async () => {
        const chat = new Chat({
            participants: [userId1]
        })
        const error = await chat.validate().catch(err => err)
        expect(error.errors.participants).to.exist
    })

    it("rejects a chat with duplicate participants", async () => {
        const chat = new Chat({
            participants: [userId1, userId1]
        })
        const error = await chat.validate().catch(err => err)
        expect(error.errors.participants).to.exist
    })

    it("accepts a valid message", async () => {
        const message = new Message({
            chat: chatId,
            sender: userId1,
            text: "Hello!"
        })
        const error = await message.validate().catch(err => err)
        expect(error).to.equal(undefined)
    })

    it("requires a chat reference", async () => {
        const message = new Message({
            sender: userId1,
            text: "Hello!"
        })
        const error = await message.validate().catch(err => err)
        expect(error.errors.chat).to.exist
    })

    it("requires a sender", async () => {
        const message = new Message({
            chat: chatId,
            text: "Hello!"
        })
        const error = await message.validate().catch(err => err)
        expect(error.errors.sender).to.exist
    })

    it("rejects empty message text", async () => {
        const message = new Message({
            chat: chatId,
            sender: userId1,
            text: "   "
        })
        const error = await message.validate().catch(err => err)
        expect(error.errors.text).to.exist
    })

    it("trims message text", () => {
        const message = new Message({
            chat: chatId,
            sender: userId1,
            text: "  Hello!  "
        })
        expect(message.text).to.equal("Hello!")
    })
})
