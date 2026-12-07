import mongoose from "mongoose"

const chatSchema = new mongoose.Schema({
    participants: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],
    validate: {
        validator: participants =>
            participants.length === 2 &&
            participants[0].toString() !== participants[1].toString(),
        message: "A chat must have two different participants"
        }
    }
}, { timestamps: true })

const Chat = mongoose.model("Chat", chatSchema)

export default Chat