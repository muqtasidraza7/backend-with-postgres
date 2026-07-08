import express from "express";
import { createPost, getPosts, getSinglePost, deletePost } from "../controllers/post.controller.js";
import { protect } from "../middlewares/protect.middleware.js";

const postRoute = express.Router()

postRoute.get("/", protect, getPosts)
postRoute.post("/", protect, createPost)
postRoute.get("/:id", protect, getSinglePost)
postRoute.delete("/:id", protect, deletePost)

export default postRoute;


