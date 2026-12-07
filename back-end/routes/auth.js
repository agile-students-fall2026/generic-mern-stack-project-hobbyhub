import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { body, validationResult } from "express-validator"
import User from "../models/User.js"

const router = express.Router()

router.post(
  "/auth/register",
  [
    body("name").isString().trim().notEmpty(),
    body("email").isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 8 })
  ],

  async (req, res) => {
    const { password } = req.body || {}

    if (typeof password === "string" && password.length < 8) {
      return res.status(400).json({
        error: "Password must be at least 8 characters long"
      })
    }
const errors = validationResult(req)

if (!errors.isEmpty()) {
  return res.status(400).json({
    error: "Please provide a valid name, email, and password (at least 8 characters)"
  })
}
    const { name, email } = req.body || {}

  try {
    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({ email: normalizedEmail })

    if (existingUser) {
      return res.status(409).json({
        error: "An account with this email already exists"
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      username: new User()._id.toString(),
      passwordHash
    })

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "7d" }
    )

    return res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email
      }
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "An account with this email already exists"
      })
    }

    console.error("Registration failed:", error)

    return res.status(500).json({
      error: "Unable to create account"
    })
  }
})

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body || {}

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: "Email and password are required",
    })
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase()
    })

  const passwordMatches = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false

  if (!user || !passwordMatches) {
    return res.status(401).json({
      error: "Invalid email or password",
    })
  }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "7d" }
    )

  return res.status(200).json({
    message: "Login successful",
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email
    }
  })
  } catch (error) {
    console.error("Login failed:", error)

    return res.status(500).json({
      error: "Unable to log in"
    })
  }
})

export default router
