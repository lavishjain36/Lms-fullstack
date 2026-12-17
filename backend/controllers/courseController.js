import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import razorpay from 'razorpay'
import courseModel from '../models/courseModel.js'
import sessionModel from '../models/sessionModel.js'
import userModel from '../models/userModel.js'
import quizModel from '../models/quizModel.js'
import quizAttemptModel from '../models/quizAttemptModel.js'
import coursePaymentModel from '../models/coursePaymentModel.js'

const razorpayInstance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

const getTutorId = (req) => req.tutorId

const parsePrice = (value) => {
  const price = Number(value)
  return Number.isFinite(price) && price >= 0 ? Math.round(price) : null
}

const createCourse = async (req, res) => {
  try {
    const { title, tagline, badge, bgImage, description, subject, price, startDate, endDate } = req.body
    const tutorId = getTutorId(req)

    if (!tutorId) {
      return res.json({ success: false, message: 'Tutor not identified, please login again' })
    }
    if (!title || !title.trim()) {
      return res.json({ success: false, message: 'Course title is required' })
    }

    const coursePrice = price === undefined || price === '' ? 0 : parsePrice(price)
    if (coursePrice === null) {
      return res.json({ success: false, message: 'Enter a valid price' })
    }

    const course = await courseModel.create({
      tutorId,
      title: title.trim(),
      tagline,
      badge,
      bgImage,
      description,
      subject,
      price: coursePrice,
      startDate: startDate || '',
      endDate: endDate || '',
    })

    res.json({ success: true, message: 'Course created', course })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const getTutorCourses = async (req, res) => {
  try {
    const tutorId = getTutorId(req)
    if (!tutorId) {
      return res.json({ success: false, message: 'Tutor not identified, please login again' })
    }

    const courses = await courseModel.find({ tutorId }).sort({ createdAt: -1 }).lean()
    const courseIds = courses.map(c => c._id)
    const payments = await coursePaymentModel.find({ courseId: { $in: courseIds }, status: 'paid' }).lean()

    const coursesWithRevenue = courses.map((course) => {
      const coursePayments = payments.filter((p) => String(p.courseId) === String(course._id))
      const totalRevenue = coursePayments.reduce((sum, p) => sum + (p.amount || 0), 0)
      return {
        ...course,
        actualRevenue: totalRevenue,
      }
    })

    res.json({ success: true, courses: coursesWithRevenue })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const updateCourse = async (req, res) => {
  try {
    const { courseId, title, tagline, badge, bgImage, description, subject, price, startDate, endDate } = req.body
    const tutorId = getTutorId(req)

    const update = {}

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.json({ success: false, message: 'Course title is required' })
      }
      update.title = String(title).trim()
    }
    if (tagline !== undefined) update.tagline = String(tagline).trim()
    if (badge !== undefined) update.badge = String(badge).trim()
    if (bgImage !== undefined) update.bgImage = String(bgImage).trim()
    if (description !== undefined) update.description = String(description).trim()
    if (subject !== undefined) update.subject = String(subject).trim()
    if (startDate !== undefined) update.startDate = String(startDate).trim()
    if (endDate !== undefined) update.endDate = String(endDate).trim()

    if (price !== undefined && price !== '') {
      const coursePrice = parsePrice(price)
      if (coursePrice === null) {
        return res.json({ success: false, message: 'Enter a valid price' })
      }
      update.price = coursePrice
    }

    if (Object.keys(update).length === 0) {
      return res.json({ success: false, message: 'Nothing to update' })
    }

    const course = await courseModel.findOneAndUpdate(
      { _id: courseId, tutorId },
      { $set: update },
      { returnDocument: 'after' }
    )

    if (!course) return res.json({ success: false, message: 'Course not found' })
    res.json({ success: true, message: 'Course updated', course })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const setCoursePrice = async (req, res) => {
  try {
    const { courseId, price } = req.body
    const tutorId = getTutorId(req)

    const coursePrice = parsePrice(price)
    if (coursePrice === null) {
      return res.json({ success: false, message: 'Enter a valid price' })
    }

    const course = await courseModel.findOneAndUpdate(
      { _id: courseId, tutorId },
      { $set: { price: coursePrice } },
      { returnDocument: 'after' }
    )

    if (!course) return res.json({ success: false, message: 'Course not found' })
    res.json({
      success: true,
      message: coursePrice === 0 ? 'Course is now free' : `Price set to ₹${coursePrice}`,
      course,
    })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const addModule = async (req, res) => {
  try {
    const { courseId, title, recordingUrl, notesUrl, sessions } = req.body
    const tutorId = getTutorId(req)

    if (!title || !title.trim()) {
      return res.json({ success: false, message: 'Module title is required' })
    }

    const course = await courseModel.findOneAndUpdate(
      { _id: courseId, tutorId },
      {
        $push: {
          modules: {
            title: title.trim(),
            recordingUrl: (recordingUrl || '').trim(),
            notesUrl: (notesUrl || '').trim(),
            sessions: Array.isArray(sessions) ? sessions : [],
          },
        },
      },
      { returnDocument: 'after' }
    )

    if (!course) return res.json({ success: false, message: 'Course not found' })
    res.json({ success: true, message: 'Module added', course })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const updateModule = async (req, res) => {
  try {
    const { courseId, moduleId, title, recordingUrl, notesUrl, sessions } = req.body
    const tutorId = getTutorId(req)

    const course = await courseModel.findOne({ _id: courseId, tutorId })
    if (!course) {
      return res.json({ success: false, message: 'Course not found or unauthorized' })
    }

    const courseModule = course.modules.id(moduleId)
    if (!courseModule) {
      return res.json({ success: false, message: 'Module not found' })
    }

    if (title) courseModule.title = title.trim()
    if (recordingUrl !== undefined) courseModule.recordingUrl = recordingUrl.trim()
    if (notesUrl !== undefined) courseModule.notesUrl = notesUrl.trim()
    if (Array.isArray(sessions)) courseModule.sessions = sessions

    await course.save()
    res.json({ success: true, message: 'Module updated successfully', course })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const updateSessionContent = async (req, res) => {
  try {
    const { courseId, moduleId, sessionId, recordingUrl, notesUrl } = req.body
    const tutorId = getTutorId(req)

    const course = await courseModel.findOne({ _id: courseId, tutorId })
    if (!course) {
      return res.json({ success: false, message: 'Course not found or unauthorized' })
    }

    const moduleItem = course.modules.id(moduleId)
    if (!moduleItem) {
      return res.json({ success: false, message: 'Module not found' })
    }

    const sessionItem = moduleItem.sessions.id(sessionId)
    if (!sessionItem) {
      return res.json({ success: false, message: 'Session not found' })
    }

    if (recordingUrl !== undefined) sessionItem.recordingUrl = recordingUrl.trim()
    if (notesUrl !== undefined) sessionItem.notesUrl = notesUrl.trim()

    await course.save()
    res.json({ success: true, message: 'Session recording & notes updated successfully', course })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const deleteModule = async (req, res) => {
  try {
    const { courseId, moduleId } = req.body
    const tutorId = getTutorId(req)

    const course = await courseModel.findOneAndUpdate(
      { _id: courseId, tutorId },
      { $pull: { modules: { _id: moduleId } } },
      { returnDocument: 'after' }
    )

    if (!course) return res.json({ success: false, message: 'Course not found' })
    res.json({ success: true, message: 'Module removed', course })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const getMyStudents = async (req, res) => {
  try {
    const tutorId = getTutorId(req)

    const sessions = await sessionModel
      .find({ tutorId, cancelled: { $ne: true } })
      .select('userId')
      .lean()

    const ids = [...new Set(sessions.map((s) => String(s.userId)))]
    const students = await userModel
      .find({ _id: { $in: ids } })
      .select('name email')
      .lean()

    res.json({ success: true, students })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const shareCourse = async (req, res) => {
  try {
    const { courseId, studentIds } = req.body
    const tutorId = getTutorId(req)

    if (!Array.isArray(studentIds)) {
      return res.json({ success: false, message: 'studentIds must be a list' })
    }

    const paidIds = await coursePaymentModel
      .find({ courseId, status: 'paid' })
      .distinct('userId')

    const finalIds = [...new Set([...studentIds, ...paidIds].map(String))]

    const course = await courseModel.findOneAndUpdate(
      { _id: courseId, tutorId },
      { $set: { enrolledStudents: finalIds } },
      { returnDocument: 'after' }
    )

    if (!course) return res.json({ success: false, message: 'Course not found' })
    res.json({
      success: true,
      message: `Course shared with ${studentIds.length} student(s)`,
      course,
    })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const setVisibility = async (req, res) => {
  try {
    const { courseId, visibility } = req.body
    const tutorId = getTutorId(req)

    if (!['everyone', 'selected'].includes(visibility)) {
      return res.json({ success: false, message: 'Invalid visibility' })
    }

    const course = await courseModel.findOneAndUpdate(
      { _id: courseId, tutorId },
      { $set: { visibility } },
      { returnDocument: 'after' }
    )

    if (!course) return res.json({ success: false, message: 'Course not found' })
    res.json({
      success: true,
      message:
        visibility === 'everyone'
          ? 'Course is now visible to everyone'
          : 'Course limited to selected students',
      course,
    })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const getUserIdFromToken = (req) => {
  try {
    if (!req.headers.token) return null
    return jwt.verify(req.headers.token, process.env.JWT_SECRET).id
  } catch {
    return null
  }
}

const hasCourseAccess = (course, userId) => {
  if (!(course.price > 0)) return true
  if (!userId) return false
  return (course.enrolledStudents || []).some((id) => String(id) === String(userId))
}

const getPublicCourses = async (req, res) => {
  try {
    const userId = getUserIdFromToken(req)

    const courses = await courseModel
      .find({ visibility: 'everyone', isActive: true, adminDisabled: { $ne: true } })
      .populate('tutorId', 'name image subject')
      .sort({ createdAt: -1 })
      .lean()

    const result = courses.map((course) => {
      const hasAccess = hasCourseAccess(course, userId)
      const { enrolledStudents, ...rest } = course
      if (hasAccess) return { ...rest, hasAccess }

      return {
        ...rest,
        hasAccess,
        modules: (course.modules || []).map((m) => ({
          _id: m._id,
          title: m.title,
          sessions: (m.sessions || []).map((s) => ({ _id: s._id, title: s.title, date: s.date, time: s.time })),
        })),
      }
    })

    res.json({ success: true, courses: result })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const setCourseActive = async (req, res) => {
  try {
    const { courseId, isActive } = req.body
    const tutorId = getTutorId(req)

    if (typeof isActive !== 'boolean') {
      return res.json({ success: false, message: 'isActive must be true or false' })
    }

    const existing = await courseModel.findOne({ _id: courseId, tutorId }).select('adminDisabled')
    if (!existing) return res.json({ success: false, message: 'Course not found' })
    if (isActive && existing.adminDisabled) {
      return res.json({ success: false, message: 'This course was disabled by admin. Contact admin.' })
    }

    const course = await courseModel.findOneAndUpdate(
      { _id: courseId, tutorId },
      { $set: { isActive } },
      { returnDocument: 'after' }
    )

    if (!course) return res.json({ success: false, message: 'Course not found' })
    res.json({
      success: true,
      message: isActive ? 'Course restored' : 'Course archived',
      course,
    })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.body
    const tutorId = getTutorId(req)

    const course = await courseModel.findOne({ _id: courseId, tutorId })
    if (!course) return res.json({ success: false, message: 'Course not found' })

    const quizzes = await quizModel.find({ courseId }).select('_id')
    const attempts = await quizAttemptModel.countDocuments({
      quizId: { $in: quizzes.map((q) => q._id) },
    })

    if (course.enrolledStudents.length > 0 || attempts > 0) {
      return res.json({
        success: false,
        message: 'This course has students or quiz results. Archive it instead.',
      })
    }

    await quizModel.deleteMany({ courseId })
    await courseModel.findByIdAndDelete(courseId)

    res.json({ success: true, message: 'Course deleted' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const createCourseOrder = async (req, res) => {
  try {
    const { courseId } = req.body
    const userId = req.userId

    const course = await courseModel.findOne({
      _id: courseId,
      isActive: true,
      adminDisabled: { $ne: true },
    })
    if (!course) return res.json({ success: false, message: 'Course not available' })
    if (!(course.price > 0)) return res.json({ success: false, message: 'This course is free' })
    if (course.enrolledStudents.some((id) => String(id) === String(userId))) {
      return res.json({ success: false, message: 'You already have access' })
    }

    const order = await razorpayInstance.orders.create({
      amount: Math.round(course.price * 100),
      currency: process.env.CURRENCY || 'INR',
      receipt: String(course._id),
    })

    await coursePaymentModel.create({
      userId,
      courseId,
      amount: course.price,
      orderId: order.id,
      status: 'pending',
    })

    res.json({ success: true, order })
  } catch (error) {
    console.log(error)
    res.status(500).json({ success: false, message: error.message })
  }
}

const verifyCoursePayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment details' })
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex')

    if (expected !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' })
    }

    const payment = await coursePaymentModel.findOneAndUpdate(
      { orderId: razorpay_order_id, userId: req.userId },
      { $set: { status: 'paid', paymentId: razorpay_payment_id } },
      { returnDocument: 'after' }
    )
    if (!payment) {
      return res.status(400).json({ success: false, message: 'Payment record not found' })
    }

    await courseModel.findByIdAndUpdate(payment.courseId, {
      $addToSet: { enrolledStudents: req.userId },
    })

    res.json({ success: true, message: 'Payment successful, course unlocked' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ success: false, message: error.message })
  }
}

const getMyCourses = async (req, res) => {
  try {
    const courses = await courseModel
      .find({ enrolledStudents: req.userId })
      .populate('tutorId', 'name image subject')
      .sort({ createdAt: -1 })
      .lean()

    const result = courses.map(({ enrolledStudents, ...rest }) => ({
      ...rest,
      hasAccess: true,
      unavailable: !rest.isActive || rest.adminDisabled === true,
    }))

    res.json({ success: true, courses: result })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const getCourseById = async (req, res) => {
  try {
    const { id } = req.params
    const userId = getUserIdFromToken(req)

    const course = await courseModel.findOne({ _id: id, adminDisabled: { $ne: true } })
      .populate('tutorId', 'name image subject')
      .lean()

    if (!course) {
      return res.json({ success: false, message: 'Course not found' })
    }

    const hasAccess = hasCourseAccess(course, userId)
    const { enrolledStudents, ...rest } = course

    res.json({
      success: true,
      course: { ...rest, hasAccess },
    })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const addDoubt = async (req, res) => {
  try {
    const { courseId, text } = req.body
    const userId = req.userId

    if (!text || !text.trim()) {
      return res.json({ success: false, message: 'Doubt text is required' })
    }

    const course = await courseModel.findById(courseId)
    if (!course) return res.json({ success: false, message: 'Course not found' })

    course.doubts = course.doubts || []
    course.doubts.push({
      userId,
      text: text.trim(),
      reply: '',
      createdAt: new Date(),
    })
    await course.save()

    res.json({ success: true, message: 'Doubt posted successfully' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const getCourseDoubts = async (req, res) => {
  try {
    const { courseId } = req.params
    const course = await courseModel.findById(courseId).populate('doubts.userId', 'name image')
    if (!course) return res.json({ success: false, message: 'Course not found' })

    res.json({ success: true, doubts: course.doubts || [] })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const replyDoubt = async (req, res) => {
  try {
    const { courseId, doubtId, reply } = req.body
    const tutorId = req.tutorId

    if (!reply || !reply.trim()) {
      return res.json({ success: false, message: 'Reply text is required' })
    }

    const course = await courseModel.findOne({ _id: courseId, tutorId })
    if (!course) return res.json({ success: false, message: 'Course not found or unauthorized' })

    const doubt = course.doubts.id(doubtId)
    if (!doubt) return res.json({ success: false, message: 'Doubt not found' })

    doubt.reply = reply.trim()
    doubt.replyCreatedAt = new Date()
    await course.save()

    res.json({ success: true, message: 'Reply posted successfully', course })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

const addSessionReview = async (req, res) => {
  try {
    const { courseId, moduleId, sessionId, rating, comment } = req.body
    const userId = req.userId

    const user = await userModel.findById(userId)
    const course = await courseModel.findById(courseId)
    if (!course) return res.json({ success: false, message: 'Course not found' })

    const mod = course.modules.id(moduleId)
    if (!mod) return res.json({ success: false, message: 'Module not found' })

    const session = mod.sessions.id(sessionId)
    if (!session) return res.json({ success: false, message: 'Session not found' })

    session.reviews = session.reviews || []
    
    const alreadyReviewed = session.reviews.some((r) => String(r.userId) === String(userId))
    if (alreadyReviewed) {
      return res.json({ success: false, message: 'You have already reviewed this session' })
    }

    session.reviews.push({
      userId,
      userName: user ? user.name : 'Student',
      rating: Number(rating) || 5,
      comment: (comment || '').trim(),
    })

    await course.save()
    res.json({ success: true, message: 'Session feedback submitted successfully' })
  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

export {
  createCourse,
  getTutorCourses,
  updateCourse,
  setCoursePrice,
  addModule,
  updateModule,
  updateSessionContent,
  deleteModule,
  getMyStudents,
  shareCourse,
  setVisibility,
  getPublicCourses,
  setCourseActive,
  deleteCourse,
  createCourseOrder,
  verifyCoursePayment,
  getMyCourses,
  getCourseById,
  addDoubt,
  getCourseDoubts,
  replyDoubt,
  addSessionReview,
}