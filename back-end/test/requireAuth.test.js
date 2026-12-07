import express from "express"
import jwt from "jsonwebtoken"
import { randomBytes } from "node:crypto"
import { expect } from "chai"
import request from "supertest"
import requireAuth from "../middleware/requireAuth.js"

describe("JWT authentication middleware", () => {
    const app = express()
    const originalSecret = process.env.JWT_SECRET
    const testSecret = randomBytes(32).toString("hex")
    
    app.get("/protected", requireAuth, (req, res) => {
        res.json({user:req.user})
    })

    beforeEach(() => {
        process.env.JWT_SECRET = testSecret
    })

    after(() => {
        if(originalSecret === undefined) {
            delete process.env.JWT_SECRET
        } else {
            process.env.JWT_SECRET = originalSecret
        }
    })

    it("rejects requests without a token", async () => {
        const res = await request(app).get("/protected")
        expect(res.status).to.equal(401)
        expect(res.body.error).to.equal("Authorization token required")
    })
    it("rejects an empty token", async () => {
        const res = await request(app)
            .get("/protected")
            .set("Authorization", "Bearer")
        expect(res.status).to.equal(401)
    })
    it("accepts a valid token", async () => {
        const token = jwt.sign(
            {id: 1},
            testSecret,
            {expiresIn: "1h"}
        )
        const res = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`)
        expect(res.status).to.equal(200)
        expect(res.body.user.id).to.equal(1)
    })
    it("rejects an invalid token", async () => {
        const res = await request(app)
            .get("/protected")
            .set("Authorization", "Bearer invalid-token")
        expect(res.status).to.equal(401)
    })
    it("rejects an expired token", async() => {
        const token = jwt.sign(
            {id: 1},
            testSecret,
            {expiresIn: -1}
        )
        const res = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`)
        expect(res.status).to.equal(401)
    })
    it("rejects a token with the wrong secret", async() => {
        const token = jwt.sign(
            {id: 1},
            "different-test-secret",
            {expiresIn: "1h"}
        )
        const res = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`)
        expect(res.status).to.equal(401)
    })
    it("rejects requests when the secret is missing", async() => {
        delete process.env.JWT_SECRET
        const token = jwt.sign(
            {id: 1},
            testSecret,
            {expiresIn: "1h"}
        )
        const res = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`)
        expect(res.status).to.equal(500)
    })
})