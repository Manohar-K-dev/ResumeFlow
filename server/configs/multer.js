import multer from "multer";

// replace disk storage with memory storage so uploaded file is available in req.file.buffer
const storage = multer.memoryStorage();

const upload = multer({ storage });

export default upload;
