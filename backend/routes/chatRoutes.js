import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getChatMessages,sendMessage } from "../controllers/chatController.js";

const router = express.Router();

router.get("/messages", protect, getChatMessages);
router.post("/send-message", protect, sendMessage);

export default router;
