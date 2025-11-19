import express from "express";
// controller
import {
  createResume,
  deleteResume,
  getPublicResumeById,
  getResumeById,
  updateResume,
} from "../controllers/resumeController.js";
// middleware
import protect from "../middlewares/authMiddleware.js";
// config
import upload from "../configs/multer.js";

const resumeRouter = express.Router();

// post
resumeRouter.post("/create", protect, createResume);
// put
resumeRouter.put("/update", upload.single("image"), protect, updateResume);
// delete
resumeRouter.delete("/delete/:resumeId", protect, deleteResume);
// get
resumeRouter.get("/get/:resumeId", protect, getResumeById);
resumeRouter.get("/public/:resumeId", getPublicResumeById);

export default resumeRouter;
