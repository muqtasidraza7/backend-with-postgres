import { prisma } from "../config/db.js"
import { postSchema } from "../schemas/postSchema.js"
import { errorResponse, successResponse } from "../utils/response.js"

export const createPost = async (req, res) => {
    try {
        const data = postSchema.safeParse(req.body)
        if (!data.success) {
            return errorResponse(res, 400, "Post data is not valid")
        }

        const { title, content } = data.data

        const post = await prisma.post.create({
            data: {
                title,
                content,
                authorId: req.user.id
            }
        })

        return successResponse(res, 200, post)
    } catch (error) {
        console.error("Error creating post: ", error)
        return errorResponse(res, 500, "Internal server error while creating post")
    }
}

export const getPosts = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1)
        const limit = Math.min(100, parseInt(req.query.limit) || 20)
        const posts = await prisma.post.findMany({
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { createAt: "desc" },
            include: {
                author: { select: { name: true } }
            }
        })

        return successResponse(res, 200, posts)
    } catch (error) {
        console.error("Error fetching posts: ", error)
        return errorResponse(res, 500, "Internal server error while fetching posts")
    }
}

export const getSinglePost = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10)
        if (isNaN(id)) {
            return errorResponse(res, 400, "Invalid post ID format")
        }

        const post = await prisma.post.findUnique({
            where: { id },
            include: {
                author: { select: { name: true } }
            }
        })

        if (!post) {
            return errorResponse(res, 404, "This post does not exist")
        }

        return successResponse(res, 200, post)
    } catch (error) {
        console.error("Error fetching post: ", error)
        return errorResponse(res, 500, "Internal server error while fetching post")
    }
}

export const deletePost = async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10)
        if (isNaN(id)) {
            return errorResponse(res, 400, "Invalid post ID format")
        }

        const post = await prisma.post.findUnique({
            where: { id }
        })

        if (!post) {
            return errorResponse(res, 404, "This post does not exist")
        }

        if (post.authorId !== req.user.id) {
            return errorResponse(res, 403, "You are not allowed to delete this post")
        }

        await prisma.post.delete({
            where: { id }
        })

        return successResponse(res, 200, {
            message: "Post has been deleted successfully"
        })
    } catch (error) {
        console.error("Error deleting post: ", error)
        return errorResponse(res, 500, "Internal server error while deleting post")
    }
} 