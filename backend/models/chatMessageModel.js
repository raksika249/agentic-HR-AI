import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema({

  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false
  },

  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  senderType: {
    type: String,
    enum: ["USER", "AI"],
    required: true
  },

  message: {
    type: String,
    required: true
  }

}, { timestamps: true });

export default mongoose.model("ChatMessage", chatMessageSchema);