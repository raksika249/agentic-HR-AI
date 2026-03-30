import EmployeeProfile from "../models/EmployeeProfile.js";
import path from "path";
import fs from "fs";
import Notification from "../models/notificationModel.js";
import User from "../models/User.js";
import { generateOnboardingMessage } from "../services/aiService.js";
import ChatMessage from "../models/chatMessageModel.js";
import { getMissingDocuments } from "../utils/documentHelper.js";
import { logAction } from "../services/governanceAgent.js";

export const downloadOfferLetter = async (req, res) => {
  try {
    const profile = await EmployeeProfile.findOne({
      employeeId: req.user.id
    });

    if (!profile || !profile.offerLetter?.filePath) {
      return res.status(404).json({
        success: false,
        message: "Offer letter not found"
      });
    }

    const absolutePath = path.resolve(profile.offerLetter.filePath);

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({
        success: false,
        message: "File not found on server"
      });
    }


/* ⭐ ADD GOVERNANCE LOG HERE */
await logAction({
  action: "OFFER_LETTER_DOWNLOADED",
  performedBy: req.user._id,
  role: "EMPLOYEE",
  targetEmployee: req.user._id,
  details: "Employee downloaded offer letter",
  metadata: {
    filePath: profile.offerLetter.filePath
  }
});


    return res.download(absolutePath);

  } catch (error) {
    console.error("Download Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

export const uploadDocument = async (req, res) => {
  try {

    let { documentType } = req.body||{};

    if (!documentType) {
      return res.status(400).json({
        success: false,
        message: "Document type is required"
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    console.log("upload body",req.body);
    console.log("upload files",req.files);

    // convert documentType to array if single value
    let docTypes = documentType;
    if (!Array.isArray(docTypes)) {
      docTypes = [docTypes];
    }

    const profile = await EmployeeProfile.findOne({
      employeeId: req.user.id
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Employee profile not found"
      });
    }

    const employee = await User.findById(req.user.id);
    const employeeName = employee?.name || "Employee";

    // find HR only once
    const hrUser = await User.findOne({ role: "HR" });

    // ensure upload folder exists
    if (!fs.existsSync("uploads/documents")) {
      fs.mkdirSync("uploads/documents", { recursive: true });
    }

    for (let index = 0; index < req.files.length; index++) {

      const file = req.files[index];

      const docType = docTypes[index] || docTypes[0];

      const normalizedDocType = docType.toLowerCase().trim();

      const ext = path.extname(file.originalname);

      const safeDocName = normalizedDocType.replace(/\s+/g, "_");

      const newFileName = `${req.user.id}_${safeDocName}${ext}`;

      const newPath = `uploads/documents/${newFileName}`;

      fs.renameSync(file.path, newPath);

      const existingDoc = profile.uploadedDocuments.find(
        doc => doc.documentType === normalizedDocType
      );

      if (existingDoc) {

        existingDoc.filePath = newPath;
        existingDoc.status = "Pending";
        existingDoc.uploadedAt = new Date();
        existingDoc.hrComment = "";

      } else {

        profile.uploadedDocuments.push({
          documentType: normalizedDocType,
          filePath: newPath,
          status: "Pending",
          uploadedAt: new Date()
        });

      }

      // 🔔 Notify HR
      if (hrUser) {
        await Notification.create({
          receiver: hrUser._id,
          title: "Document Uploaded",
          message: `${employeeName} uploaded ${normalizedDocType} for review.`,
          type: "DOCUMENT_UPLOAD"
        });
      }

    }

    await profile.save();

    // 🤖 Check missing documents
    const missingDocs = getMissingDocuments(profile.uploadedDocuments);

    if (missingDocs.length > 0) {

      const aiMessage = await generateOnboardingMessage({
        type: "MISSING_DOCUMENTS",
        employeeName,
        documentName: missingDocs.join(", ")
      });

      await ChatMessage.create({
        senderType: "AI",
        receiver: req.user.id,
        message: `${documentType} uploaded successfully. However, the following documents are still missing: ${missingDocs.join(", ")}. ${aiMessage}`,
      });

    }

    await logAction({
      action: "DOCUMENT_UPLOADED",
      performedBy: req.user._id,
      role: "EMPLOYEE",
      targetEmployee: req.user._id,
      details: `${documentType} document uploaded`,
      metadata: {
        fileName: req.files[0].filename
      }
    });

    return res.status(200).json({
      success: true,
      message: "Document(s) uploaded successfully"
    });

  } catch (error) {

    console.error("Upload Error:", error);

    return res.status(500).json({
      success: false,
      message: "Upload failed"
    });

  }
};