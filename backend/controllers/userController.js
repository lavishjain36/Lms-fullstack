import validator from 'validator'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import fs from 'fs'
import mongoose from 'mongoose'
import { v2 as cloudinary } from 'cloudinary'
import userModel from '../models/userModel.js'
import tutorModel from '../models/tutorModel.js'
import sessionModel from '../models/sessionModel.js'
import reviewModel from '../models/reviewModel.js'
import razorpay from 'razorpay'
import crypto from 'crypto'
import { blocksFor, blockCount, toMinutes, STEP, DAY_END } from '../utils/slotUtils.js'

const razorpayInstance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})
const sessionLength = (session) => blockCount(session.duration || STEP) * STEP
const getSessionEnd = (session) => {
  const [d, m, y] = String(session.slotDate).split('_').map(Number)
  const startMinutes = toMinutes(session.slotTime)
  if (!d || !m || !y || startMinutes === null) return 0
  const startMs = Date.UTC(y, m - 1, d) + startMinutes * 60000 - 5.5 * 3600000
  return startMs + (session.duration || STEP) * 60000
}

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !password || !email) {
      return res.json({ success: false, message: 'Missing Details' })
    }
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: 'Enter a valid email' })
    }
    if (password.length < 8) {
      return res.json({ success: false, message: 'Enter a strong password' })
    }

    const normalizedEmail = validator.normalizeEmail(email)
    if (await userModel.findOne({ email: normalizedEmail })) {
      return res.json({ success: false, message: 'Email already registered' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await new userModel({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    }).save()

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ success: true, token, name: user.name })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await userModel.findOne({ email: validator.normalizeEmail(email || '') })
    if (!user) {
      return res.json({ success: false, message: 'User does not exist' })
    }

    if (user.isActive === false) {
      return res.json({ success: false, message: 'Your account has been deactivated. Contact admin.' })
    }

    const isMatch = await bcrypt.compare(password || '', user.password)
    if (!isMatch) {
      return res.json({ success: false, message: 'Invalid credentials' })
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ success: true, token, name: user.name })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}
const getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId).select('-password')
    if (!user) {
      return res.json({ success: false, message: 'User not found' })
    }
    res.json({ success: true, user })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}
const updateProfile = async (req, res) => {
  const imageFile = req.file
  try {
    const { name, phone, address, dob, gender, preferences } = req.body

    if (!name?.trim()) {
      return res.json({ success: false, message: 'Name is required' })
    }
    if (phone && !validator.isMobilePhone(String(phone), 'any')) {
      return res.json({ success: false, message: 'Enter a valid phone number' })
    }
    if (gender && !['Male', 'Female', 'Other'].includes(gender)) {
      return res.json({ success: false, message: 'Select a valid gender' })
    }

    let parsedAddress = { line1: '', line2: '' }
    if (address) {
      try {
        parsedAddress = JSON.parse(address)
      } catch {
        return res.json({ success: false, message: 'Address must be valid JSON' })
      }
    }

    let parsedPreferences = { subjects: [], goal: '' }
    if (preferences) {
      try {
        parsedPreferences = JSON.parse(preferences)
      } catch {
        parsedPreferences = { subjects: [], goal: '' }
      }
    }

    const updateData = {
      name: name.trim(),
      address: parsedAddress,
      preferences: parsedPreferences,
    }
    if (phone) updateData.phone = phone
    if (dob) updateData.dob = dob
    if (gender) updateData.gender = gender

    if (imageFile) {
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: 'image' })
      updateData.image = imageUpload.secure_url
    }

    await userModel.findByIdAndUpdate(req.userId, updateData)
    res.json({ success: true, message: 'Profile Updated' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  } finally {
    if (imageFile?.path) fs.unlink(imageFile.path, () => {})
  }
}
const bookSession = async (req, res) => {
  try {
    const userId = req.userId
    const { tutorId, slotDate, slotTime, duration } = req.body

    if (!tutorId || !slotDate || !slotTime) {
      return res.json({ success: false, message: 'Missing booking details' })
    }

    const mins = Number(duration)
    if (![15, 30, 60, 120].includes(mins)) {
      return res.json({ success: false, message: 'Invalid session duration' })
    }

    const start = toMinutes(slotTime)
    if (start === null) {
      return res.json({ success: false, message: 'Invalid slot time' })
    }
    const end = start + blockCount(mins) * STEP
    if (end > DAY_END) {
      return res.json({ success: false, message: 'This session would run past 9:00 pm. Pick an earlier time.' })
    }

    const tutorData = await tutorModel.findById(tutorId).select('-password')
    if (!tutorData || !tutorData.available || tutorData.isActive === false) {
      return res.json({ success: false, message: 'Tutor not available' })
    }
    const takenMinutes = (tutorData.slots_booked?.[slotDate] || []).map(toMinutes)
    const blocks = blocksFor(slotTime, mins)
    if (blocks.some((b) => takenMinutes.includes(toMinutes(b)))) {
      return res.json({ success: false, message: 'Slot not available' })
    }
    const studentSessions = await sessionModel.find({
      userId,
      slotDate,
      cancelled: { $ne: true },
    })

    const studentBusy = studentSessions.some((s) => {
      const sStart = toMinutes(s.slotTime)
      if (sStart === null) return false
      const sEnd = sStart + sessionLength(s)
      return start < sEnd && end > sStart
    })

    if (studentBusy) {
      return res.json({
        success: false,
        message: 'You already have a session at this time. Please choose another slot.',
      })
    }

    const userData = await userModel.findById(userId).select('-password')
    const tutorInfo = tutorData.toObject()
    delete tutorInfo.slots_booked

    await new sessionModel({
      userId,
      tutorId,
      userData,
      tutorData: tutorInfo,
      amount: Math.round((Number(tutorData.fees) * mins) / 60),
      duration: mins,
      slotDate,
      slotTime,
      date: Date.now(),
    }).save()

    await tutorModel.findByIdAndUpdate(tutorId, {
      $addToSet: { [`slots_booked.${slotDate}`]: { $each: blocks } },
    })

    res.json({ success: true, message: 'Session booked' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const listSessions = async (req, res) => {
  try {
    const sessions = await sessionModel.find({ userId: req.userId })

    const reviews = await reviewModel
      .find({ sessionId: { $in: sessions.map((s) => s._id) } })
      .select('sessionId')
    const reviewedIds = new Set(reviews.map((r) => String(r.sessionId)))

    const result = sessions.map((s) => ({ ...s.toObject(), reviewed: reviewedIds.has(String(s._id)) }))
    res.json({ success: true, sessions: result })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const getStudentSessions = async (req, res) => {
  try {
    const userId = req.userId
    const sessions = await sessionModel.find({ userId })
    res.json({ success: true, sessions })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const cancelSession = async (req, res) => {
  try {
    const { sessionId } = req.body
    const session = await sessionModel.findById(sessionId)

    if (!session || String(session.userId) !== String(req.userId)) {
      return res.json({ success: false, message: 'Unauthorized action' })
    }
    if (session.cancelled) {
      return res.json({ success: false, message: 'Session already cancelled' })
    }

    await sessionModel.findByIdAndUpdate(sessionId, { cancelled: true })

    await tutorModel.findByIdAndUpdate(session.tutorId, {
      $pull: {
        [`slots_booked.${session.slotDate}`]: {
          $in: blocksFor(session.slotTime, session.duration || STEP),
        },
      },
    })

    res.json({ success: true, message: 'Session cancelled' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const paymentRazorpay = async (req, res) => {
  try {
    const { sessionId } = req.body
    const sessionData = await sessionModel.findById(sessionId)

    if (!sessionData || sessionData.cancelled || String(sessionData.userId) !== String(req.userId)) {
      return res.json({ success: false, message: 'Session cancelled or not found' })
    }
    if (sessionData.payment) {
      return res.json({ success: false, message: 'Session already paid' })
    }

    const options = {
      amount: Math.round(sessionData.amount * 100),
      currency: process.env.CURRENCY || 'INR',
      receipt: String(sessionId),
    }

    const order = await razorpayInstance.orders.create(options)
    res.json({ success: true, order })
  } catch (error) {
    
    res.status(500).json({ success: false, message: error.message })
  }
}
const verifyRazorpay = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment details' })
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' })
    }

    const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)
    await sessionModel.findByIdAndUpdate(orderInfo.receipt, { payment: true })

    res.json({ success: true, message: 'Payment successful' })
  } catch (error) {
    
    res.status(500).json({ success: false, message: error.message })
  }
}
const recalcTutorRating = async (tutorId) => {
  const [stats] = await reviewModel.aggregate([
    { $match: { tutorId: new mongoose.Types.ObjectId(String(tutorId)) } },
    { $group: { _id: '$tutorId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  await tutorModel.findByIdAndUpdate(tutorId, {
    rating: stats ? Math.round(stats.avg * 10) / 10 : 0,
    reviewCount: stats ? stats.count : 0,
  })
}

const addReview = async (req, res) => {
  try {
    const userId = req.userId
    const { sessionId, rating, comment } = req.body

    const r = Number(rating)
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      return res.json({ success: false, message: 'Rating must be 1 to 5' })
    }

    const session = await sessionModel.findById(sessionId)
    if (!session || String(session.userId) !== String(userId)) {
      return res.json({ success: false, message: 'Session not found' })
    }
    if (session.cancelled) {
      return res.json({ success: false, message: 'Cancelled sessions cannot be reviewed' })
    }
    const timeIsOver = getSessionEnd(session) > 0 && getSessionEnd(session) < Date.now()
    if (!session.isCompleted && !timeIsOver) {
      return res.json({ success: false, message: 'You can review only completed sessions' })
    }
    if (await reviewModel.findOne({ sessionId })) {
      return res.json({ success: false, message: 'Already reviewed' })
    }

    await reviewModel.create({
      tutorId: session.tutorId,
      userId,
      sessionId,
      rating: r,
      comment: (comment || '').trim().slice(0, 500),
    })
    await recalcTutorRating(session.tutorId)

    res.json({ success: true, message: 'Thanks for your review' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const getTutorReviews = async (req, res) => {
  try {
    const { tutorId } = req.params

    const reviews = await reviewModel.find({ tutorId })
      .populate('userId', 'name image')
      .sort({ createdAt: -1 })

    const count = reviews.length
    const total = reviews.reduce((sum, r) => sum + r.rating, 0)
    const average = count ? Math.round((total / count) * 10) / 10 : 0

    const students = await sessionModel.distinct('userId', { tutorId, isCompleted: true })

    res.json({
      success: true,
      average,
      count,
      studentsTaught: students.length,
      reviews: reviews.map((r) => ({
        _id: r._id,
        userName: r.userId?.name || 'Student',
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
      })),
    })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

export {
  registerUser, loginUser, getProfile, updateProfile,
  bookSession, listSessions, cancelSession,
  paymentRazorpay, verifyRazorpay,
  addReview, getTutorReviews, getStudentSessions,
}