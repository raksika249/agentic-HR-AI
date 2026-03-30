import User from "../models/User.js";
import EmployeeProfile from "../models/EmployeeProfile.js";
import bcrypt from "bcryptjs";
import generatePassword from "../utils/generatePassword.js";
import sendEmail from "../utils/sendEmail.js";
import { generateOfferLetter } from "../services/pdfService.js";
import Notification from "../models/notificationModel.js";
import ChatMessage from "../models/chatMessageModel.js";
import { generateOnboardingMessage } from "../services/aiService.js";
import { logAction } from "../services/governanceAgent.js";

export const onboardEmployee = async (req, res) => {
  try {
    const {
      name,
      email,
      contactNumber,
      companyName,
      position,
      salary,
      joiningDate,
      address,
      city
    } = req.body;

    // Validate required fields
    if (!name || !email || !position || !salary || !joiningDate) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing"
      });
    }

    // Check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Employee already exists"
      });
    }

    // Generate password
    const plainPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // 1️⃣ Create User
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "Employee",
      lastLogin: null
    });

    // 2️⃣ Create EmployeeProfile
    const newProfile = await EmployeeProfile.create({
      employeeId: newUser._id,
      personalDetails: {
        address,
        city,
        phone: contactNumber
      },
      jobDetails: {
        position,
        salary,
        joiningDate
      }
    });

    // 3️⃣ Generate Offer Letter PDF
    const filePath = await generateOfferLetter({
      _id: newUser._id,
      name,
      role: position,
      salary,
      joiningDate,
      address,
      city
    });

    // 4️⃣ Save Offer Letter in Profile
    newProfile.offerLetter.filePath = filePath;
    await newProfile.save();

    // 🤖 AI Welcome + Required Documents message
    const aiMessage = await generateOnboardingMessage({
      type: "DOCUMENT_LIST",
      employeeName: name
    });

    await ChatMessage.create({
      receiver: newUser._id,
      senderType: "AI",
      message: aiMessage
    });

await Notification.create({
  receiver: newUser._id,
  title: "Offer Letter Generated",
  message: "Your offer letter has been generated. Please review it in the onboarding section.",
  type: "OFFER_LETTER_GENERATED"
});

    // 5️⃣ Send Email
    const emailContent = `
Dear ${name},

You have been selected as ${position} at ${companyName}.

Your login credentials:

Email: ${email}
Password: ${plainPassword}

Please login and change your password.

Regards,
${companyName}
`;

    await sendEmail(email, "Welcome to the Company", emailContent);

    await logAction({
      action: "EMPLOYEE_ONBOARDED",
      performedBy: req.user?._id || null,   // HR who created
      role: "HR",
      targetEmployee: newUser._id,
      details: `${name} onboarded as ${position}`,
      metadata: {
        salary,
        joiningDate,
        offerLetter: filePath
      }
    });

    return res.status(201).json({
      success: true,
      message: "Employee onboarded successfully",
      data: {
        employeeId: newUser._id,
        profileId: newProfile._id
      }
    });

  } catch (error) {
    console.error("Onboard Error:", error);
    return res.status(500).json({
      success: false,
      message: "Employee onboarding failed"
    });
  }
};

export const reviewDocument = async (req, res) => {
  try {
    console.log("USER:", req.user);
    console.log("REVIEW DOCUMENT API HIT");
    console.log("body:", req.body);

    const { employeeId, documentId, status, hrComment } = req.body;

    const profile = await EmployeeProfile.findOne({ employeeId });

    if (!profile) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const document = profile.uploadedDocuments.id(documentId);

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    document.status = status;
    document.hrComment = hrComment;
    document.reviewedAt = new Date();

    await profile.save();

    await logAction({
      action: status === "Approved"
        ? "DOCUMENT_APPROVED"
        : "DOCUMENT_REJECTED",
      performedBy: req.user._id,
      role: "HR",
      targetEmployee: employeeId,
      details: `${document.documentType} ${status.toLowerCase()}`,
      metadata: {
        comment: hrComment
      }
    });

    // 🔔 Notification
    const notificationType =
    status === "Approved" ? "DOCUMENT_APPROVED" : "DOCUMENT_REJECTED";

    await Notification.create({
      receiver: employeeId,
      sender: req.user.id, // HR who reviewed
      title: `Document ${status}`,
      message: `Your ${document.documentType} has been ${status.toLowerCase()}.`,
      type: notificationType
    });

    const user = await User.findById(employeeId);
    // 🤖 AI Message
    const aiMessage = await generateOnboardingMessage({
      type: status === "Approved" ? "APPROVAL" : "REJECTION",
      employeeName: user.name,
      documentName: document.documentType,
      hrComment
    });

    await ChatMessage.create({
      sender: null ,
      receiver: employeeId,
      senderType:"AI",
      message: aiMessage
    });

    // ⭐ If Approved → Ask Next Document
    if (status === "Approved") {

      const nextDoc = profile.uploadedDocuments.find(
        doc => doc.status === "Not Uploaded"
      );

      if (nextDoc) {

        await logAction({
          action: "AI_NEXT_DOCUMENT_PROMPT",
          role: "AI_AGENT",
          targetEmployee: employeeId,
          details: `AI asked employee to upload ${nextDoc.documentType}`
        });

        const nextMessage = await generateOnboardingMessage({
          type: "NEXT_DOCUMENT",
          employeeName: profile.name,
          documentName: nextDoc.documentType
        });

        await ChatMessage.create({
          sender: null,
          receiver: employeeId,
          senderType:"AI",
          message: nextMessage
        });

      }
    }

    res.status(200).json({
      success: true,
      message: `Document ${status}`
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPendingDocuments = async (req, res) => {
  try {

    const profiles = await EmployeeProfile
      .find()   // ⭐ remove condition here
      .populate("employeeId", "name email");

    const pendingDocs = [];

    profiles.forEach(profile => {

      if (!profile.employeeId) return;
      if (!profile.uploadedDocuments?.length) return;

      profile.uploadedDocuments.forEach(doc => {

        if (doc.status === "Pending") {

          pendingDocs.push({
            employeeId: profile.employeeId._id,
            employeeName: profile.employeeId.name,
            email: profile.employeeId.email,
            documentId: doc._id,
            documentType: doc.documentType,
            filePath: doc.filePath,
            uploadedAt: doc.uploadedAt
          });

        }

      });

    });

    res.status(200).json({
      success: true,
      count: pendingDocs.length,
      data: pendingDocs
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
};