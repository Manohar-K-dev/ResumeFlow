import express from "express";
// Middleware
import protect from "../middlewares/authMiddleware.js";
// Controller
import {
  enhanceJobDescription,
  enhanceProfessionalSummary,
  uploadResume,
} from "../controllers/aiController.js";
// add multer upload
import upload from "../configs/multer.js";

const aiRouter = express.Router();

aiRouter.post("/enhance-pro-sum", protect, enhanceProfessionalSummary);
aiRouter.post("/enhance-job-desc", protect, enhanceJobDescription);
// accept a file named "file" along with other form fields
aiRouter.post("/upload-resume", protect, upload.single("file"), uploadResume);

export default aiRouter;
