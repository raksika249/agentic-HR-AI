import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({

  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  date: {
    type: String,
    required: true
  },

  clockIn: Date,

  clockOut: Date,

  workingHours: {
    type: Number,
    default: 0
  },

  status: {
    type: String,
    enum: ["PRESENT", "ABSENT", "HALF_DAY"],
    default: "ABSENT"
  }

}, { timestamps: true });

export default mongoose.model("Attendance", attendanceSchema);