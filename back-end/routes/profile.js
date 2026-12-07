import express from "express"
import multer from "multer"
import path from "node:path"
import User from "../models/User.js"
import formatProfile from "../utils/formatProfile.js"
import requireAuth from "../middleware/requireAuth.js"
import { body, validationResult } from "express-validator"

const router = express.Router()

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads")
    },
    filename: (req, file, cb) => {
        cb(
            null, `profile-${Date.now()}${path.extname(file.originalname)}`
        )
    },
})

const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024},
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"]
        cb(null, allowedTypes.includes(file.mimetype))
    },
})

router.get("/profile", requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .populate("hobbies")
        if (!user) {
            return res.status(404).json({
                error: "Profile not found"
            })
        }
        res.json(formatProfile(user))
    } catch (error) {
        console.error("Failed to load profile:", error)
        res.status(500).json({
            error: "Unable to load profile"
        })
    }
})

router.get("/profiles/:username", async (req, res) => {
    try{
        const user = await User.findOne({
            username: req.params.username,
            privacy: "public"
        }).populate("hobbies")

        if(!user){
            return res.status(404).json({
                error: "Profile not found"
            })
        }
        res.json(formatProfile(user))
    } catch(error){
        console.error("Failed to load profile:", error)
        res.status(500).json({
            error: "Unable to load profile"
        })
    }
})

router.post(
    "/profile/edit",
    requireAuth,
    [
        body("firstName").isString().trim().notEmpty(),
        body("lastName").isString().trim().notEmpty(),
        body("username").isString().trim().notEmpty(),
    ],
    async (req, res) => {
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: "First name, last name, and username are required"
            })
        }
        try {
            const { firstName, lastName, username } = req.body

            const user = await User.findById(req.user.userId)

            if (!user) {
                return res.status(404).json({
                    error: "Profile not found"
                })
            }
            user.name = `${firstName} ${lastName}`
            user.username = username
            await user.save()
            await user.populate("hobbies")
            res.json(formatProfile(user))
        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({
                    error: "Username already exists"
                })
            }
            console.error("Failed to update profile:", error)
            res.status(500).json({
                error: "Unable to update profile"
        })
     }
})

router.post(
    "/profile/privacy",
    requireAuth,
    [body("privacy").isIn(["public", "private"]),],
    async (req, res) => {
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: "Privacy must be public or private"
            })
        }
        try {
            const user = await User.findById(req.user.userId)
            if (!user) {
                return res.status(404).json({
                    error: "Profile not found"
                })
            }
            user.privacy = req.body.privacy
            await user.save()
            await user.populate("hobbies")
            res.json(formatProfile(user))
        } catch (error) {
            console.error("Failed to update privacy:", error)
            res.status(500).json({
                error: "Unable to update privacy"
        })
    }
})


router.post(
    "/profile/hobbies",
    requireAuth,
    [body("hobby").isString().trim().notEmpty(),],
    async (req, res) => {
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({
                error: "Hobby name is required"
            })
        }
        try {
            const hobbyName = req.body.hobby
            const user = await User.findById(req.user.userId)
                .populate("hobbies")
            if (!user) {
                return res.status(404).json({
                    error: "Profile not found"
                })
            }
            const existingHobbies = formatProfile(user).hobbies
            if (existingHobbies.includes(hobbyName)) {
                return res.status(409).json({
                    error: "Hobby already exists"
                })
            }
            user.profileHobbies.push(hobbyName)
            await user.save()
            res.status(201).json(formatProfile(user))
        } catch (error) {
            console.error("Failed to add hobby:", error)
            res.status(500).json({
                error: "Unable to add hobby"
        })
    }
})

router.delete(
    "/profile/hobbies/:hobby",
    requireAuth,
    async (req, res) => {
        const hobbyName = req.params.hobby.trim()
        if (!hobbyName) {
            return res.status(400).json({
                error: "Hobby name is required"
            })
        }
        try {
            const user = await User.findById(req.user.userId)
                .populate("hobbies")
            if (!user) {
                return res.status(404).json({
                    error: "Profile not found"
                })
            }
            const index = user.profileHobbies.indexOf(hobbyName)
            if (index !== -1) {
                user.profileHobbies.splice(index, 1)
            } else {
                const existingHobby = user.hobbies.find(
                    hobby => hobby && hobby.name === hobbyName
                )
                if (!existingHobby) {
                    return res.status(404).json({
                        error: "Hobby not found"
                    })
                }
                user.hobbies = user.hobbies.filter(
                    hobby => hobby && hobby.name !== hobbyName
                )
            }
            await user.save()
            await user.populate("hobbies")
            res.json(formatProfile(user))
        } catch (error) {
            console.error("Failed to remove hobby:", error)
            res.status(500).json({
                error: "Unable to remove hobby"
        })
    }
})

router.post("/profile/picture", requireAuth, (req, res) => {
    upload.single("picture")(req, res, async err => {
        if (err) {
            return res.status(400).json({
                error: "Invalid image upload"
            })
        }
        if (!req.file) {
            return res.status(400).json({
                error: "Profile picture is required"
            })
        }
        try {
            const user = await User.findById(req.user.userId)
            if (!user) {
                return res.status(404).json({
                    error: "Profile not found"
                })
            }
            user.picture = `/uploads/${req.file.filename}`
            await user.save()
            await user.populate("hobbies")
            res.json(formatProfile(user))
        } catch (error) {
            console.error("Failed to update picture:", error)
            res.status(500).json({
                error: "Unable to update picture"
            })
        }
    })
})

export default router