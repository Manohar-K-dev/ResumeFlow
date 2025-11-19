import "dotenv/config";
import express from "express";
import cors from "cors";
// Configs
import connectDB from "./configs/db.js";
// Routes
import userRouter from "./routes/userRoutes.js";
import resumeRouter from "./routes/resumeRoutes.js";
import aiRouter from "./routes/aiRoutes.js";

const app = express();
const port = process.env.PORT || 3000;

// Database connection
await connectDB();

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => res.send("Server is live..."));
// Routes
app.use("/api/users", userRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api/ai", aiRouter);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
