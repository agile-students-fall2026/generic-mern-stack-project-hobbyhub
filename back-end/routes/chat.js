
import express from "express"
import mongoose from "mongoose"
import { body, validationResult } from "express-validator"
import Chat from "../models/Chat.js"
import Message from "../models/Message.js"
import requireAuth from "../middleware/requireAuth.js"

const router = express.Router()

const formatMessage = (message, userId) => ({
    id: message._id.toString(),
    text: message.text,
    sentByMe: message.sender.toString() === userId
})

const formatChat = (chat, userId, messages) => {
    const otherUser = chat.participants.find(
        participant => participant && participant._id.toString() !== userId
    )
    return {
        id: chat._id.toString(),
        name: otherUser ? otherUser.name : "Unknown user",
        username: otherUser ? otherUser.username : "",
        messages: messages.map(message => formatMessage(message, userId))
    }
}

const findMyChat = (id, userId) => Chat.findOne({
    _id: id,
    participants: userId
}).populate("participants", "name username")

router.get("/chats", requireAuth, async (req, res) => {
    try {
        const userId = req.user.userId
        const chats = await Chat.find({ participants: userId })
            .populate("participants", "name username")
            .sort({ createdAt: -1 })
        const ids = chats.map(chat => chat._id)
        const messages = await Message.find({ chat: { $in: ids } })
            .sort({ createdAt: 1 })
        res.json(chats.map(chat => formatChat(
            chat,
            userId,
            messages.filter(
                message => message.chat.toString() === chat._id.toString()
            )
        )))
    } catch (error) {
        console.error("Failed to load chats:", error)
        res.status(500).json({
            error: "Unable to load chats"
        })
    }
})

router.get("/chats/:id", requireAuth, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({
            error: "Chat not found"
        })
    }
    try {
        const chat = await findMyChat(req.params.id, req.user.userId)
        if (!chat) {
            return res.status(404).json({
                error: "Chat not found"
            })
        }
        const messages = await Message.find({ chat: chat._id })
            .sort({ createdAt: 1 })
        res.json(formatChat(chat, req.user.userId, messages))
    } catch (error) {
        console.error("Failed to load chat:", error)
        res.status(500).json({
            error: "Unable to load chat"
        })
    }
})

router.get("/chats/:id/messages", requireAuth, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({
            error: "Chat not found"
        })
    }
    try {
        const chat = await findMyChat(req.params.id, req.user.userId)

        if (!chat) {
            return res.status(404).json({
                error: "Chat not found"
            })
        }
        const messages = await Message.find({ chat: chat._id })
            .sort({ createdAt: 1 })
        res.json(messages.map(
            message => formatMessage(message, req.user.userId)
        ))
    } catch (error) {
        console.error("Failed to load messages:", error)
        res.status(500).json({
            error: "Unable to load messages"
        })
    }
})

router.post(
    "/chats/:id/messages",
    requireAuth,
    [
        body("text").isString().trim().notEmpty(),
    ],
    async (req, res) => {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                error: "Chat not found"
            })
        }
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: "Message text is required"
            })
        }
        try {
            const chat = await findMyChat(
                req.params.id,
                req.user.userId
            )
            if (!chat) {
                return res.status(404).json({
                    error: "Chat not found"
                })
            }
            const message = await Message.create({
                chat: chat._id,
                sender: req.user.userId,
                text: req.body.text
            })
            res.status(201).json(
                formatMessage(message, req.user.userId)
            )
        } catch (error) {
            console.error("Failed to send message:", error)
            res.status(500).json({
                error: "Unable to send message"
            })
        }
    }
)

export default router
