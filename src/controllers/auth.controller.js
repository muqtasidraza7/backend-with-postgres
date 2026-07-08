
import { errorResponse, successResponse } from "../utils/response.js"
import { registerSchema, loginSchema } from "../schemas/authSchema.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { createUser, findUserByEmail } from "../services/auth.service.js"

export const registerUser = async (req, res) => {
    try {
        const data = registerSchema.safeParse(req.body)
        if (!data.success) {
            return errorResponse(res, 400, data.error.errors)
        }

        const { name, email, password, age, role } = data.data

        // Check duplicate email
        const existingUser = await findUserByEmail(email)
        if (existingUser) {
            return errorResponse(res, 409, "A user with this email already exists")
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Create user via service
        const user = await createUser({
            name, email, password: hashedPassword, age, role
        })

        return successResponse(res, 201, {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        })

    } catch (error) {
        console.error("Registration Error:", error)
        return errorResponse(res, 500, "Internal server error while registering user")
    }
}

export const loginUser = async (req, res) => {
    try {
        const data = loginSchema.safeParse(req.body)
        if (!data.success) {
            return errorResponse(res, 400, data.error.errors)
        }

        const { email, password } = data.data


        const user = await findUserByEmail(email)
        if (!user) {
            return errorResponse(res, 401, "Wrong email or password")
        }


        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return errorResponse(res, 401, "Wrong email or password")
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        )

        return successResponse(res, 200, { token })

    } catch (error) {
        console.error("Login Error:", error)
        return errorResponse(res, 500, "Internal server error while logging in")
    }
}