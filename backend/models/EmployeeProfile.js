import mongoose from "mongoose";

const employeeProfileSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },

  personalDetails: {
    address: String,
    city: String,
    phone: String
  },

  jobDetails: {
    position: String,
    salary: String,
    joiningDate: String
  },

  offerLetter: {
    filePath: String,
    status: {
      type: String,
      enum: ["Generated", "Reviewed", "Rejected"],
      default: "Generated"
    }
  },

  uploadedDocuments: [
    {
      documentType: {
        type: String,
        required: true
      },
      filePath: String,

      status: {
        type: String,
        enum: ["Not Uploaded", "Pending", "Approved", "Rejected"],
        default: "Not Uploaded"
      },

      hrComment: String,
      uploadedAt: Date,
      reviewedAt: Date
    }
  ]

}, { timestamps: true });

export default mongoose.model("EmployeeProfile", employeeProfileSchema);