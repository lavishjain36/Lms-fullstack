import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  image: { type: String, default: "data:image/png;base64,....." }, 
  address: { type: Object, default: { line1: '', line2: '' } },
  gender: { type: String, default: "Not Selected" },
  dob: { type: String, default: "Not Selected" },
  phone: { type: String, default: '000000000' },
  isActive: { type: Boolean, default: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },


  preferences: {
    subjects: { type: [String], default: [] },
    goal: { type: String, default: '' }
  }
}, { timestamps: true })

const userModel = mongoose.models.user || mongoose.model('user', userSchema)
export default userModel