import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null // null means system/AI
  },

  title: {
    type: String,
    required: true
  },

  message: {
    type: String,
    required: true
  },

  type: {
    type: String,
    enum: [
      "DOCUMENT_UPLOAD",
      "DOCUMENT_APPROVED",
      "DOCUMENT_REJECTED",
      "OFFER_LETTER_GENERATED",
      "ORIENTATION_SCHEDULED",
      "PROFILE_UPDATED",
      "LEAVE_APPROVED",
      "LEAVE_REJECTED",
      "SYSTEM"
    ],
    required: true
  },

  isRead: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

export default mongoose.model("Notification", notificationSchema);