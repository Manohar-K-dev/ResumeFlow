import imagekit from "../configs/imageKit.js";
import Resume from "../models/Resume.js";

// Controller for creating a new resume
// POST: /api/resumes/create
export const createResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { title } = req.body;

    // create new resume
    const newResume = await Resume.create({ userId, title });
    // return success message
    return res
      .status(201)
      .json({ message: "Resume created successfully", resume: newResume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// Controller for deleting a resume
// DELETE: /api/resumes/delete
export const deleteResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    await Resume.findOneAndDelete({ userId, _id: resumeId });

    // return success message
    return res.status(201).json({ message: "Resume deleted successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// get user resume by id
// GET: /api/resumes/get
export const getResumeById = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId } = req.params;

    // Fix: query should match _id to resumeId
    const resume = await Resume.findOne({ userId, _id: resumeId });

    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    resume.__v = undefined;
    resume.createdAt = undefined;
    resume.updatedAt = undefined;

    return res.status(200).json({ resume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// get resume by id public
// GET: /api/resumes/public
export const getPublicResumeById = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await Resume.findOne({ public: true, _id: resumeId });

    if (!resume) {
      return res.status(404).json({ message: "Resume not fount" });
    }

    return res.status(200).json({ resume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

// controller for updating a resume
// PUT: /api/resumes/update
export const updateResume = async (req, res) => {
  try {
    const userId = req.userId;
    const { resumeId, resumeData, removeBackground } = req.body;
    const image = req.file;

    let resumeDataCopy;
    if (typeof resumeData === "string") {
      resumeDataCopy = await JSON.parse(resumeData);
    } else {
      resumeDataCopy = structuredClone(resumeData);
    }

    if (image) {
      // Support both disk-storage (image.path) and memory-storage (image.buffer)
      const transformationPre =
        "w-300,h-300,fo-face,z-0.75" + (removeBackground ? ",e-bgremove" : "");

      // Wrap upload in try/catch — if upload fails, do not abort the entire request
      try {
        // Prefer memory buffer uploads (multer.memoryStorage)
        if (image.buffer && image.buffer.length) {
          // Try data URI first (ImageKit accepts data:<mimetype>;base64,...)
          const dataUri = `data:${image.mimetype};base64,${image.buffer.toString(
            "base64"
          )}`;
          const response = await imagekit.files.upload({
            file: dataUri,
            fileName: image.originalname || "resume.jpg",
            folder: "user-resumes",
            transformation: { pre: transformationPre },
          });
          resumeDataCopy.personal_info = resumeDataCopy.personal_info || {};
          resumeDataCopy.personal_info.image = response.url;
        } else if (typeof image.path === "string" && image.path.trim().length) {
          // Fallback for disk storage — only call createReadStream when path is valid
          const fs = await import("fs");
          const imageBufferData = fs.createReadStream(image.path);
          const response = await imagekit.files.upload({
            file: imageBufferData,
            fileName: image.originalname || "resume.jpg",
            folder: "user-resumes",
            transformation: { pre: transformationPre },
          });
          resumeDataCopy.personal_info = resumeDataCopy.personal_info || {};
          resumeDataCopy.personal_info.image = response.url;
        } else {
          // Defensive: unexpected req.file shape — skip upload
          console.warn(
            "updateResume: uploaded file present but no buffer or valid path found on req.file:",
            Object.keys(image || {})
          );
        }
      } catch (uploadErr) {
        // Log upload error and continue — do not return 400 for image upload failures
        console.error(
          "updateResume: image upload failed:",
          uploadErr?.message || uploadErr
        );
      }
    }

    // Use findOneAndUpdate with filter so we ensure user owns the resume
    const resume = await Resume.findOneAndUpdate(
      { userId, _id: resumeId },
      resumeDataCopy,
      { new: true }
    );

    return res.status(200).json({ message: "Saved successfully", resume });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
