import "dotenv/config"
import mongoose from "mongoose"
import app from "./app.js"

const port = process.env.PORT || 3000

const startServer = async() => {
  try{
    if(!process.env.MONGODB_URI){
      throw new Error("MONGODB_URI is missing")
    }

    await mongoose.connect(process.env.MONGODB_URI)
    console.log("Connected to MongoDB")
    app.listen(port, () => {
      console.log(`Server running on port ${port}`)
    })
  } catch (error) {
    console.error("Database connection failed:", error.message)
    process.exit(1)
  }
}

startServer()