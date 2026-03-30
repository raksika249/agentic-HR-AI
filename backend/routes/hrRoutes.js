import express from "express";
import { onboardEmployee, reviewDocument, getPendingDocuments} from "../controllers/hrController.js";
import { protect ,authorize} from "../middleware/authMiddleware.js";
const router = express.Router();

// HR only route
router.post("/onboard-employee", protect,authorize("HR"), onboardEmployee);
router.get("/pending-documents", protect,authorize("HR"),getPendingDocuments);
router.post("/review-document",protect,authorize("HR"),reviewDocument);

export default router;