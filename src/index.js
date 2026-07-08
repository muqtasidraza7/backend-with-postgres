import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import morgan from "morgan"
import helmet from "helmet"
import authRouter from "./routes/auth.route.js"

dotenv.config()

const app = express()

app.use(helmet())
app.use(cors())
app.use(morgan("dev"))
app.use(express.json())

app.use("/api/auth", authRouter)

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🚀`)
})