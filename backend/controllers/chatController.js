import ChatMessage from "../models/chatMessageModel.js";
import { generateOnboardingMessage } from "../services/aiService.js";
import User from "../models/User.js";
import EmployeeProfile from "../models/EmployeeProfile.js";
import { logAction } from "../services/governanceAgent.js";
import AuditLog from "../models/AuditLog.js";
import { askPolicyAgent } from "../services/policyAgentService.js";
import { isPolicyQuestion } from "../services/intentService.js";


export const getChatMessages = async (req, res) => {
  try {

    const messages = await ChatMessage.find({
      receiver: req.user.id
    })
    .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: messages
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
};

export const sendMessage = async (req, res) => {

  try {

    const { message } = req.body||{};

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required"
      });
    }
    console.log("REQ BODY", req.body);

    const employee = await User.findById(req.user.id);
    const employeeName = employee?.name || "Employee";

    // 1️⃣ store user message
    await ChatMessage.create({
      sender: req.user.id,
      receiver: req.user.id,
      senderType: "USER",
      message
    });

    const lastChats = await ChatMessage.find({
      receiver: req.user.id
    })
    .sort({ createdAt: -1 })
    .limit(6);

    const recentChats = lastChats
      .reverse()
      .map(c => `${c.senderType}: ${c.message}`)
      .join("\n");

    const profile = await EmployeeProfile.findOne({
        employeeId: req.user.id
      });

      let workflowState = "Employee profile not created yet";

      if (profile && profile.uploadedDocuments?.length > 0) {
        workflowState = profile.uploadedDocuments
          .map(d => `${d.documentType} → ${d.status}`)
          .join("\n");
      }

      // ⭐ FETCH GOVERNANCE LOGS HERE (VERY IMPORTANT POSITION)
      const logs = await AuditLog.find({
        targetEmployee: req.user.id
      })
      .sort({ createdAt: -1 })
      .limit(5);

      let activityTimeline = "No recent activity";

      if (logs && logs.length > 0) {
        activityTimeline = logs
          .reverse()
          .map(l => `${l.action}`)
          .join("\n");
      }

      // 2️⃣ generate AI reply
     let aiReply;

      if (isPolicyQuestion(message)) {

      console.log("🧠 Policy intent detected");

      const policyAnswer = await askPolicyAgent(message);

      if (policyAnswer) {
        aiReply = policyAnswer;
      } else {

        console.log("⚠️ Policy agent fallback → General AI");

        aiReply = await generateOnboardingMessage({
          type: "GENERAL",
          employeeName,
          documentName: message,
          recentChats,
          workflowState,
          activityTimeline
        });
      }

    } else {

      aiReply = await generateOnboardingMessage({
        type: "GENERAL",
        employeeName,
        documentName: message,
        recentChats,
        workflowState,
        activityTimeline
      });

    }

    // 3️⃣ store AI message
    await ChatMessage.create({
      receiver: req.user.id,
      senderType: "AI",
      message: aiReply
    });

    return res.status(200).json({
      success: true,
      reply: aiReply
    });

  } catch (error) {

    console.error("Chat Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};