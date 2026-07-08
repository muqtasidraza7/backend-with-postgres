import { errorResponse } from "../utils/response.js"
import jwt from "jsonwebtoken"
export const protect = (req, res, next) => {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return errorResponse(res, 400, "Token does not exist")
    }
    const authToken = authHeader.split(" ")[1]
    try {
        const decode = jwt.verify(authToken, process.env.JWT_SECRET)
        req.user = decode
    } catch (error) {
        return errorResponse(res, 400, "Error while verifying the token")
    }
    next()
}