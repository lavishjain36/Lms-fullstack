import tutorModel from '../models/tutorModel.js'
import sessionModel from '../models/sessionModel.js'
import reviewModel from '../models/reviewModel.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import validator from 'validator'
import { blocksFor, STEP } from '../utils/slotUtils.js'

const changeAvailability = async (req, res) => {
  try {
    const { tutorId } = req.body

    const tutorData = await tutorModel.findById(tutorId)
    await tutorModel.findByIdAndUpdate(tutorId, { available: !tutorData.available })

    res.json({ success: true, message: 'Availability Changed' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const tutorList = async (req, res) => {
  try {
    const tutors = await tutorModel
      .find({ isActive: { $ne: false } })
      .select(['-password', '-email'])
    res.json({ success: true, tutors })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const loginTutor = async (req, res) => {
  try {
    const { email, password } = req.body

    const normalizedEmail = validator.normalizeEmail(email.trim())
    const tutor = await tutorModel.findOne({ email: normalizedEmail })

    if (!tutor) {
      return res.json({ success: false, message: 'Invalid credentials' })
    }

    if (tutor.isActive === false) {
      return res.json({ success: false, message: 'Your account has been deactivated. Contact admin.' })
    }

    const isMatch = await bcrypt.compare(password, tutor.password)

    if (isMatch) {
      const token = jwt.sign({ id: tutor._id }, process.env.JWT_SECRET)
      res.json({ success: true, token })
    } else {
      res.json({ success: false, message: 'Invalid credentials' })
    }
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}
const sessionsTutor = async (req, res) => {
  try {
    const sessions = await sessionModel.find({ tutorId: req.tutorId })
    res.json({ success: true, sessions })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const completeSession = async (req, res) => {
  try {
    const { sessionId } = req.body
    const sessionData = await sessionModel.findById(sessionId)

    if (sessionData && String(sessionData.tutorId) === String(req.tutorId)) {
      await sessionModel.findByIdAndUpdate(sessionId, { isCompleted: true })
      return res.json({ success: true, message: 'Session Completed' })
    }
    res.json({ success: false, message: 'Action failed' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const cancelSession = async (req, res) => {
  try {
    const { sessionId } = req.body
    const sessionData = await sessionModel.findById(sessionId)

    if (sessionData && String(sessionData.tutorId) === String(req.tutorId)) {
      if (sessionData.cancelled) {
        return res.json({ success: false, message: 'Session already cancelled' })
      }
      await sessionModel.findByIdAndUpdate(sessionId, { cancelled: true })
      await tutorModel.findByIdAndUpdate(sessionData.tutorId, {
        $pull: {
          [`slots_booked.${sessionData.slotDate}`]: {
            $in: blocksFor(sessionData.slotTime, sessionData.duration || STEP),
          },
        },
      })
      return res.json({ success: true, message: 'Session Cancelled' })
    }
    res.json({ success: false, message: 'Action failed' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const tutorProfile = async (req, res) => {
  try {
    const profileData = await tutorModel.findById(req.tutorId).select('-password')
    res.json({ success: true, profileData })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const updateTutorProfile = async (req, res) => {
  try {
    const { fees, about, address } = req.body

    const updateData = { fees, about }
    if (address) updateData.address = address

    await tutorModel.findByIdAndUpdate(req.tutorId, updateData)
    res.json({ success: true, message: 'Profile Updated' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const tutorChangeAvailability = async (req, res) => {
  try {
    const tutorData = await tutorModel.findById(req.tutorId)
    if (!tutorData) {
      return res.json({ success: false, message: 'Tutor not found' })
    }

    const available = !tutorData.available
    await tutorModel.findByIdAndUpdate(req.tutorId, { available })

    res.json({
      success: true,
      available,
      message: available ? 'You are now available' : 'You are now unavailable',
    })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}
const tutorDashboard = async (req, res) => {
  try {
    const tutorId = req.tutorId
    const sessions = await sessionModel.find({ tutorId })

    let earnings = 0
    sessions.forEach((item) => {
      if (!item.cancelled && (item.isCompleted || item.payment)) {
        earnings += item.amount
      }
    })

    const students = []
    sessions.forEach((item) => {
      const id = String(item.userId)
      if (!students.includes(id)) students.push(id)
    })

    const dashData = {
      earnings,
      sessions: sessions.length,
      students: students.length,
      latestSessions: [...sessions].reverse().slice(0, 5),
    }

    res.json({ success: true, dashData })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const myReviews = async (req, res) => {
  try {
    const reviews = await reviewModel.find({ tutorId: req.tutorId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
    res.json({ success: true, reviews })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const uploadRecording = async (req, res) => {
    try {
        const { sessionId, recordingUrl, notesUrl } = req.body;
        
        const session = await sessionModel.findById(sessionId);
        if (!session || String(session.tutorId) !== String(req.tutorId)) {
            return res.json({ success: false, message: 'Unauthorized or session not found' });
        }

        await sessionModel.findByIdAndUpdate(sessionId, { 
            recordingUrl: recordingUrl || session.recordingUrl, 
            notesUrl: notesUrl || session.notesUrl 
        });

        res.json({ success: true, message: "Recording & Notes uploaded successfully!" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

export {
  changeAvailability,
  tutorList,
  loginTutor,
  sessionsTutor,
  completeSession,
  cancelSession,
  tutorProfile,
  updateTutorProfile,
  tutorChangeAvailability,
  tutorDashboard,
  myReviews,
  uploadRecording,
}