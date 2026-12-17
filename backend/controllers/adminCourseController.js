import mongoose from 'mongoose'
import courseModel from '../models/courseModel.js'
import coursePaymentModel from '../models/coursePaymentModel.js'
import userModel from '../models/userModel.js'

const statusOf = (course) => {
  if (course.adminDisabled) return 'disabled'
  if (course.isActive === false) return 'archived'
  return 'active'
}

const contentStats = (course) => {
  let sessions = 0
  let withRecording = 0
  let withNotes = 0
  let ratingSum = 0
  let ratingCount = 0

  for (const m of course.modules || []) {
    for (const s of m.sessions || []) {
      sessions += 1
      if (s.recordingUrl) withRecording += 1
      if (s.notesUrl) withNotes += 1
      for (const r of s.reviews || []) {
        ratingSum += r.rating
        ratingCount += 1
      }
    }
  }

  const doubts = course.doubts || []
  return {
    modules: (course.modules || []).length,
    sessions,
    withRecording,
    withNotes,
    rating: ratingCount ? Math.round((ratingSum / ratingCount) * 10) / 10 : 0,
    ratingCount,
    doubtsTotal: doubts.length,
    doubtsOpen: doubts.filter((d) => !d.reply).length,
  }
}



const adminCoursesList = async (req, res) => {
  try {
    const courses = await courseModel
      .find({})
      .populate('tutorId', 'name email image')
      .sort({ createdAt: -1 })
      .lean()

   
    const paid = await coursePaymentModel.aggregate([
      { $match: { status: 'paid' } },
      {
        $group: {
          _id: '$courseId',
          revenue: { $sum: '$amount' },
          students: { $addToSet: '$userId' },
        },
      },
    ])
    const paidMap = new Map(paid.map((p) => [String(p._id), p]))

    const rows = courses.map((c) => {
      const p = paidMap.get(String(c._id))
      return {
        _id: c._id,
        title: c.title,
        subject: c.subject,
        badge: c.badge,
        bgImage: c.bgImage,
        price: c.price || 0,
        status: statusOf(c),
        visibility: c.visibility,
        tutor: c.tutorId
          ? { _id: c.tutorId._id, name: c.tutorId.name, email: c.tutorId.email, image: c.tutorId.image }
          : null,
        enrolled: (c.enrolledStudents || []).length,
        paidStudents: p ? p.students.length : 0,
        revenue: p ? p.revenue : 0,
        createdAt: c.createdAt,
        ...contentStats(c),
      }
    })

    const totals = {
      courses: rows.length,
      active: rows.filter((r) => r.status === 'active').length,
      enrollments: rows.reduce((n, r) => n + r.enrolled, 0),
      revenue: rows.reduce((n, r) => n + r.revenue, 0),
    }

    res.json({ success: true, courses: rows, totals })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}



const adminCourseFull = async (req, res) => {
  try {
    const { courseId } = req.params
    if (!mongoose.isValidObjectId(courseId)) {
      return res.json({ success: false, message: 'Course not found' })
    }

    const course = await courseModel
      .findById(courseId)
      .populate('tutorId', 'name email image subject')
      .lean()
    if (!course) return res.json({ success: false, message: 'Course not found' })

    const payments = await coursePaymentModel
      .find({ courseId })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .lean()

    const users = await userModel
      .find({ _id: { $in: course.enrolledStudents || [] } })
      .select('name email')
      .lean()

   
    const paidByUser = new Map()
    let revenue = 0
    for (const p of payments) {
      if (p.status !== 'paid') continue
      revenue += p.amount
      const key = String(p.userId?._id)
      if (!paidByUser.has(key)) paidByUser.set(key, p)
    }

    const students = users.map((u) => {
      const p = paidByUser.get(String(u._id))
      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        source: p ? 'paid' : 'granted',
        amount: p ? p.amount : 0,
        paidAt: p ? p.updatedAt : null,
        paymentId: p ? p.paymentId : '',
      }
    })

    const paymentRows = payments.map((p) => ({
      _id: p._id,
      student: p.userId ? { name: p.userId.name, email: p.userId.email } : null,
      amount: p.amount,
      status: p.status,
      orderId: p.orderId,
      paymentId: p.paymentId,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }))

    const { enrolledStudents, doubts, tutorId, ...rest } = course

    res.json({
      success: true,
      course: { ...rest, tutor: tutorId, status: statusOf(course) },
      stats: {
        ...contentStats(course),
        enrolled: users.length,
        paidStudents: paidByUser.size,
        revenue,
      },
      students,
      payments: paymentRows,
    })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}


const adminEditCourse = async (req, res) => {
  try {
    const { courseId, title, tagline, badge, bgImage, description, subject, price, startDate, endDate } = req.body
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
      const p = Number(price)
      if (!Number.isFinite(p) || p < 0) {
        return res.json({ success: false, message: 'Enter a valid price' })
      }
      update.price = Math.round(p)
    }

    if (Object.keys(update).length === 0) {
      return res.json({ success: false, message: 'Nothing to update' })
    }

    const course = await courseModel.findByIdAndUpdate(
      courseId,
      { $set: update },
      { returnDocument: 'after' }
    )
    if (!course) return res.json({ success: false, message: 'Course not found' })

    res.json({ success: true, message: 'Course updated' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const adminSetCourseDisabled = async (req, res) => {
  try {
    const { courseId, disabled } = req.body
    if (typeof disabled !== 'boolean') {
      return res.json({ success: false, message: 'disabled must be true or false' })
    }

    const course = await courseModel.findByIdAndUpdate(
      courseId,
      { $set: { adminDisabled: disabled } },
      { returnDocument: 'after' }
    )
    if (!course) return res.json({ success: false, message: 'Course not found' })

    res.json({ success: true, message: disabled ? 'Course disabled' : 'Course enabled' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const adminRemoveSessionReview = async (req, res) => {
  try {
    const { courseId, moduleId, sessionId, reviewId } = req.body

    const course = await courseModel.findById(courseId)
    const session = course?.modules.id(moduleId)?.sessions.id(sessionId)
    if (!session || !session.reviews.id(reviewId)) {
      return res.json({ success: false, message: 'Review not found' })
    }

    session.reviews.pull({ _id: reviewId })
    await course.save()

    res.json({ success: true, message: 'Review removed' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}



const adminCoursePaymentsList = async (req, res) => {
  try {
    const { status } = req.query
    const filter = ['paid', 'pending', 'failed'].includes(status) ? { status } : {}

    const payments = await coursePaymentModel
      .find(filter)
      .populate('userId', 'name email')
      .populate('courseId', 'title')
      .sort({ createdAt: -1 })
      .limit(500)
      .lean()

    const sums = await coursePaymentModel.aggregate([
      { $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ])
    const summary = { paid: { count: 0, total: 0 }, pending: { count: 0, total: 0 }, failed: { count: 0, total: 0 } }
    for (const s of sums) {
      if (summary[s._id]) summary[s._id] = { count: s.count, total: s.total }
    }

    const rows = payments.map((p) => ({
      _id: p._id,
      student: p.userId ? { name: p.userId.name, email: p.userId.email } : null,
      course: p.courseId ? p.courseId.title : 'Deleted course',
      amount: p.amount,
      status: p.status,
      orderId: p.orderId,
      paymentId: p.paymentId,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }))

    res.json({ success: true, payments: rows, summary })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

export {
  adminCoursesList,
  adminCourseFull,
  adminEditCourse,
  adminSetCourseDisabled,
  adminRemoveSessionReview,
  adminCoursePaymentsList,
}