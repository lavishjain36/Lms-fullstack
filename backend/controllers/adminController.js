import validator from "validator"
import bcrypt from "bcrypt"
import fs from "fs"
import { v2 as cloudinary } from "cloudinary"
import tutorModel from "../models/tutorModel.js"
import jwt from 'jsonwebtoken'
import sessionModel from '../models/sessionModel.js'
import userModel from '../models/userModel.js'
import courseModel from '../models/courseModel.js'

const addTutor = async (req, res) => {
  const imageFile = req.file
  try {
    const {
      name, email, password, subject, degree, institution, country,
      experience, expertise, languages, about, fees, address
    } = req.body

    const required = { name, email, password, subject, degree, experience, about, fees, address, image: imageFile }
    const missing = Object.keys(required).filter(key => !required[key])
    if (missing.length > 0) {
      return res.json({ success: false, message: "Missing: " + missing.join(", ") })
    }

    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Please enter a valid email" })
    }

    if (!validator.isStrongPassword(password, { minLength: 8, minSymbols: 0 })) {
      return res.json({ success: false, message: "Password needs 8+ chars with upper, lower and a number" })
    }

    const normalizedEmail = validator.normalizeEmail(email)
    const exists = await tutorModel.findOne({ email: normalizedEmail })
    if (exists) {
      return res.json({ success: false, message: "Tutor with this email already exists" })
    }

    let parsedAddress
    try {
      parsedAddress = JSON.parse(address)
    } catch {
      return res.json({ success: false, message: "Address must be valid JSON" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" })

    const newTutor = new tutorModel({
      name,
      email: normalizedEmail,
      image: imageUpload.secure_url,
      password: hashedPassword,
      subject,
      degree,
      institution,
      country,
      experience: Number(experience),
      expertise,
      languages: languages ? languages.split(",").map(l => l.trim()) : [],
      about,
      fees: Number(fees),
      available: true,
      address: parsedAddress,
      date: Date.now()
    })
    await newTutor.save()

    res.json({ success: true, message: "Tutor Added" })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  } finally {
    if (imageFile?.path) fs.unlink(imageFile.path, () => {})
  }
}

const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body

    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      const token = jwt.sign(email + password, process.env.JWT_SECRET)
      res.json({ success: true, token })
    } else {
      res.json({ success: false, message: "Invalid credentials" })
    }
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const allTutors = async (req, res) => {
  try {
    const tutors = await tutorModel.find({}).select('-password')
    res.json({ success: true, tutors })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const sessionsAdmin = async (req, res) => {
  try {
    const sessions = await sessionModel.find({})
    res.json({ success: true, sessions })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const sessionCancel = async (req, res) => {
  try {
    const { sessionId } = req.body

    const sessionData = await sessionModel.findById(sessionId)
    if (!sessionData) {
      return res.json({ success: false, message: 'Session not found' })
    }

    await sessionModel.findByIdAndUpdate(sessionId, { cancelled: true })

    await tutorModel.findByIdAndUpdate(sessionData.tutorId, {
      $pull: { [`slots_booked.${sessionData.slotDate}`]: sessionData.slotTime },
    })

    res.json({ success: true, message: 'Session cancelled' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const adminDashboard = async (req, res) => {
  try {
    const tutors = await tutorModel.find({})
    const users = await userModel.find({})
    const sessions = await sessionModel.find({})

    const dashData = {
      tutors: tutors.length,
      sessions: sessions.length,
      students: users.length,
      latestSessions: sessions.reverse().slice(0, 5),
    }

    res.json({ success: true, dashData })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const allUsers = async (req, res) => {
  try {
    const users = await userModel.find({}).select('-password').lean()
    const sessions = await sessionModel.find({ cancelled: { $ne: true } })
      .select('userId tutorData.subject tutorData.name')
      .lean()

    const map = {}
    sessions.forEach((s) => {
      const id = String(s.userId)
      if (!map[id]) map[id] = { subjects: new Set(), tutors: new Set(), count: 0 }
      if (s.tutorData?.subject) map[id].subjects.add(s.tutorData.subject)
      if (s.tutorData?.name) map[id].tutors.add(s.tutorData.name)
      map[id].count += 1
    })

    const result = users.map((u) => {
      const info = map[String(u._id)]
      return {
        ...u,
        subjects: info ? [...info.subjects] : [],
        tutors: info ? [...info.tutors] : [],
        sessionCount: info ? info.count : 0,
      }
    })

    res.json({ success: true, users: result })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.body
    const user = await userModel.findById(userId)
    if (!user) return res.json({ success: false, message: 'User not found' })
    user.isActive = user.isActive === false
    await user.save()
    res.json({ success: true, message: user.isActive ? 'User activated' : 'User deactivated' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

const toggleTutorStatus = async (req, res) => {
  try {
    const { tutorId } = req.body
    const tutor = await tutorModel.findById(tutorId)
    if (!tutor) return res.json({ success: false, message: 'Tutor not found' })
    tutor.isActive = tutor.isActive === false
    await tutor.save()
    res.json({ success: true, message: tutor.isActive ? 'Tutor activated' : 'Tutor deactivated' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

const deleteTutor = async (req, res) => {
  try {
    const { tutorId } = req.body

    const tutor = await tutorModel.findByIdAndDelete(tutorId)
    if (!tutor) {
      return res.json({ success: false, message: 'Tutor not found' })
    }
    res.json({ success: true, message: 'Tutor deleted successfully' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const deleteUser = async (req, res) => {
  try {
    const { userId } = req.body

    const user = await userModel.findById(userId)
    if (!user) {
      return res.json({ success: false, message: 'User not found' })
    }

    const activeSessions = await sessionModel.find({ userId, cancelled: { $ne: true } })
    for (const s of activeSessions) {
      await sessionModel.findByIdAndUpdate(s._id, { cancelled: true })
      await tutorModel.findByIdAndUpdate(s.tutorId, {
        $pull: { [`slots_booked.${s.slotDate}`]: s.slotTime },
      })
    }

    await courseModel.updateMany(
      { enrolledStudents: userId },
      { $pull: { enrolledStudents: userId } }
    )

    await userModel.findByIdAndDelete(userId)

    res.json({ success: true, message: 'Student account deleted' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}
const adminGetAllCourses = async (req, res) => {
  try {
    const courses = await courseModel.find({})
      .populate('tutorId', 'name email subject image')
      .sort({ createdAt: -1 })
      .lean()

    res.json({ success: true, courses })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}


const adminToggleCourseStatus = async (req, res) => {
  try {
    const { courseId } = req.body
    const course = await courseModel.findById(courseId)
    if (!course) {
      return res.json({ success: false, message: 'Course not found' })
    }

    course.adminDisabled = !course.adminDisabled
    await course.save()

    res.json({
      success: true,
      message: course.adminDisabled ? 'Course disabled by Admin' : 'Course enabled by Admin',
      course,
    })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

export {
  addTutor, loginAdmin, allTutors, sessionsAdmin, sessionCancel, adminDashboard,
  allUsers, toggleUserStatus, toggleTutorStatus, deleteTutor, deleteUser, adminGetAllCourses, adminToggleCourseStatus
}