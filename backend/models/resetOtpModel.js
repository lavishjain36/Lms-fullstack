import mongoose from 'mongoose'

const resetOtpSchema = new mongoose.Schema({
  email:      { type: String, required: true },
  role:       { type: String, enum: ['user', 'tutor'], required: true },
  otpHash:    { type: String, required: true },
  attempts:   { type: Number, default: 0 },
  lastSentAt: { type: Date, default: Date.now },
  expiresAt:  { type: Date, required: true, index: { expires: 0 } }, 
})

resetOtpSchema.index({ email: 1, role: 1 }, { unique: true })

const resetOtpModel = mongoose.models.resetOtp || mongoose.model('resetOtp', resetOtpSchema)

export default resetOtpModel