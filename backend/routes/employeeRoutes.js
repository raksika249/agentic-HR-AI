import express from "express";
import { downloadOfferLetter } from "../controllers/employeeController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import { uploadDocument } from "../controllers/employeeController.js";

const router = express.Router();

router.get("/offer-letter", protect, downloadOfferLetter);
router.post("/upload-document", protect, upload.array("documents", 10), uploadDocument);

export default router;