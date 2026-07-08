import { z } from "zod"

export const postSchema = z.object({
    title: z.string().min(2, "Title must be atleast two characters"),
    content: z.string().min(10, "Content must be atleast 10 words")
})