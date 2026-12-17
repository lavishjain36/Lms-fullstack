import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import validator from 'validator'
import userModel from '../models/userModel.js'
import tutorModel from '../models/tutorModel.js'
import resetOtpModel from '../models/resetOtpModel.js'
import sendEmail from '../utils/sendEmail.js'

const OTP_MINUTES = 10
const MAX_ATTEMPTS = 5
const COOLDOWN_SECONDS = 60

const GENERIC = {
  success: true,
  message: 'If this email is registered, a 6-digit code has been sent',
}

const cleanEmail = (v) => validator.normalizeEmail(String(v || '').trim()) || ''


const resetSecret = (account) => process.env.JWT_SECRET + account.password

const buildHandlers = (model, role) => {
 
  const forgotPassword = async (req, res) => {
    try {
      const email = cleanEmail(req.body.email)
      if (!email || !validator.isEmail(email)) {
        return res.json({ success: false, message: 'Enter a valid email' })
      }

      const account = await model.findOne({ email })
      if (!account || account.isActive === false) return res.json(GENERIC)

      const existing = await resetOtpModel.findOne({ email, role })
      if (existing) {
        const wait = COOLDOWN_SECONDS - Math.floor((Date.now() - existing.lastSentAt.getTime()) / 1000)
        if (wait > 0) {
          return res.json({ success: false, message: `Please wait ${wait}s before requesting a new code` })
        }
      }

      const otp = crypto.randomInt(100000, 1000000).toString()
      const otpHash = await bcrypt.hash(otp, 8)

      await resetOtpModel.findOneAndUpdate(
        { email, role },
        {
          otpHash,
          attempts: 0,
          lastSentAt: new Date(),
          expiresAt: new Date(Date.now() + OTP_MINUTES * 60 * 1000),
        },
        { upsert: true, new: true }
      )

      try {
        await sendEmail({
          to: email,
          subject: 'Your password reset code',
          text: `Your verification code is ${otp}. It is valid for ${OTP_MINUTES} minutes. If you did not request this, ignore this email.`,
          html: `
            <div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px">
              <h2 style="margin:0 0 8px;color:#0f766e">Karka</h2>
              <p style="color:#374151">Use this code to reset your password:</p>
              <p style="font-size:32px;letter-spacing:8px;font-weight:bold;color:#111827;margin:16px 0">${otp}</p>
              <p style="color:#6b7280;font-size:13px">Valid for ${OTP_MINUTES} minutes. If you did not request this, you can ignore this email.</p>
            </div>`,
        })
      } catch (mailError) {
        
        await resetOtpModel.deleteOne({ email, role })
        return res.json({ success: false, message: 'Could not send email. Try again later' })
      }

      res.json(GENERIC)
    } catch (error) {
      
      res.json({ success: false, message: error.message })
    }
  }

  const verifyOtp = async (req, res) => {
    try {
      const email = cleanEmail(req.body.email)
      const otp = String(req.body.otp || '').trim()

      if (!email || !/^\d{6}$/.test(otp)) {
        return res.json({ success: false, message: 'Enter the 6-digit code' })
      }

      const record = await resetOtpModel.findOne({ email, role })
      if (!record || record.expiresAt < new Date()) {
        return res.json({ success: false, message: 'Code expired. Please request a new one' })
      }
      if (record.attempts >= MAX_ATTEMPTS) {
        await record.deleteOne()
        return res.json({ success: false, message: 'Too many wrong attempts. Request a new code' })
      }

      const ok = await bcrypt.compare(otp, record.otpHash)
      if (!ok) {
        record.attempts += 1
        await record.save()
        const left = MAX_ATTEMPTS - record.attempts
        return res.json({ success: false, message: `Incorrect code. ${left} attempt${left === 1 ? '' : 's'} left` })
      }

      const account = await model.findOne({ email })
      if (!account || account.isActive === false) {
        return res.json({ success: false, message: 'Account not available' })
      }

      await record.deleteOne()

      const resetToken = jwt.sign(
        { id: account._id, role, purpose: 'reset' },
        resetSecret(account),
        { expiresIn: '10m' }
      )
      res.json({ success: true, resetToken })
    } catch (error) {
      
      res.json({ success: false, message: error.message })
    }
  }

  const resetPassword = async (req, res) => {
    try {
      const { resetToken, newPassword } = req.body

      const decoded = jwt.decode(resetToken || '')
      if (!decoded || decoded.purpose !== 'reset' || decoded.role !== role) {
        return res.json({ success: false, message: 'Invalid request. Start again' })
      }

      const account = await model.findById(decoded.id)
      if (!account || account.isActive === false) {
        return res.json({ success: false, message: 'Account not available' })
      }

      try {
        jwt.verify(resetToken, resetSecret(account))
      } catch {
        return res.json({ success: false, message: 'Session expired. Start again' })
      }

      if (!validator.isStrongPassword(String(newPassword || ''), { minLength: 8, minSymbols: 0 })) {
        return res.json({ success: false, message: 'Password needs 8+ characters with upper, lower and a number' })
      }

      const hashed = await bcrypt.hash(newPassword, 10)
      await model.findByIdAndUpdate(account._id, { password: hashed })

      res.json({ success: true, message: 'Password updated. Please log in' })
    } catch (error) {
      
      res.json({ success: false, message: error.message })
    }
  }

  return { forgotPassword, verifyOtp, resetPassword }
}

export const userReset = buildHandlers(userModel, 'user')
export const tutorReset = buildHandlers(tutorModel, 'tutor')