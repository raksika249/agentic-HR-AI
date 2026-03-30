import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({

  action: {
    type: String,
    required: true
  },

  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: false
  },

  role: {
    type: String   // HR / EMPLOYEE / AI_AGENT / SYSTEM
  },

  targetEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee"
  },

  details: {
    type: String
  },

  metadata: {
    type: Object
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

export default mongoose.model("AuditLog", auditLogSchema);