import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: {
    type: String,
    unique: true
  },
  password: String,
  role: {
    type: String,
    enum: ["HR", "Manager", "Employee"]
  },
  lastLogin: {
    type: Date,
    default: null
  }
});

export default mongoose.model("User", userSchema);