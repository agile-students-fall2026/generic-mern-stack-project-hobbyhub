import jwt from "jsonwebtoken"

const requireAuth = (req, res, next) => {
    const authorization = req.headers.authorization
    if(!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Authorization token required"
        })
    }
    const token = authorization.slice(7).trim()
    if(!token){
        return res.status(401).json({
            error: "Authorization token required"
        })
    }
    if(!process.env.JWT_SECRET) {
        return res.status(500).json({
            error: "Authentication is not configured",
        })
    }
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        })
        req.user = decoded
        next()
    } catch (error) {
        return res.status(401).json({
            error: "Invalid or expired token",
        })
    }
}

export default requireAuth