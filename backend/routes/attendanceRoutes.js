import express from "express";
import {
  clockIn,
  clockOut,
  getAttendanceSummary
} from "../controllers/attendanceController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/clock-in", protect, clockIn);
router.post("/clock-out", protect, clockOut);
router.get("/summary", protect, getAttendanceSummary);

export default router;