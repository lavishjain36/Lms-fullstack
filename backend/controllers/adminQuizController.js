import mongoose from 'mongoose'
import courseModel from '../models/courseModel.js'
import quizModel from '../models/quizModel.js'
import quizAttemptModel from '../models/quizAttemptModel.js'
import userModel from '../models/userModel.js'

const adminCourseQuizReport = async (req, res) => {
  try {
    const { courseId } = req.params
    if (!mongoose.isValidObjectId(courseId)) {
      return res.json({ success: false, message: 'Course not found' })
    }

    const course = await courseModel.findById(courseId).select('title').lean()
    if (!course) return res.json({ success: false, message: 'Course not found' })

    const quizzes = await quizModel.find({ courseId }).sort({ createdAt: 1 }).lean()
    const quizIds = quizzes.map((q) => q._id)

    const attempts = await quizAttemptModel
      .find({ quizId: { $in: quizIds } })
      .sort({ createdAt: -1 })
      .lean()

    const userIds = [...new Set(attempts.map((a) => String(a.userId)))]
    const users = await userModel.find({ _id: { $in: userIds } }).select('name email').lean()
    const userMap = new Map(users.map((u) => [String(u._id), u]))
    const quizMap = new Map(quizzes.map((q) => [String(q._id), q]))

    
    const quizRows = quizzes.map((q) => {
      const mine = attempts.filter((a) => String(a.quizId) === String(q._id))
      const students = new Set(mine.map((a) => String(a.userId)))
      const passed = new Set(mine.filter((a) => a.passed).map((a) => String(a.userId)))
      return {
        _id: q._id,
        title: q.title,
        status: q.status,
        questionCount: q.questions.length,
        totalMarks: q.totalMarks,
        passPercentage: q.passPercentage,
        attempts: mine.length,
        students: students.size,
        passedStudents: passed.size,
        avgPercentage: mine.length
          ? Math.round(mine.reduce((n, a) => n + a.percentage, 0) / mine.length)
          : 0,
      }
    })

    
    const attemptRows = attempts.slice(0, 500).map((a) => {
      const u = userMap.get(String(a.userId))
      const q = quizMap.get(String(a.quizId))
      return {
        _id: a._id,
        student: u ? u.name : 'Deleted student',
        email: u ? u.email : '',
        quiz: q ? q.title : 'Deleted quiz',
        attemptNumber: a.attemptNumber,
        score: a.score,
        totalMarks: a.totalMarks,
        percentage: a.percentage,
        passed: a.passed,
        timeTaken: a.timeTaken,
        submittedAt: a.createdAt,
      }
    })

    const published = quizzes.filter((q) => q.status === 'published')
    const passedByUser = new Map() 
    for (const a of attempts) {
      if (!a.passed) continue
      const u = String(a.userId)
      const k = String(a.quizId)
      const m = passedByUser.get(u) || new Map()
      const prev = m.get(k)
      if (!prev || a.createdAt < prev) m.set(k, a.createdAt)
      passedByUser.set(u, m)
    }

    const students = userIds.map((uid) => {
      const u = userMap.get(uid)
      const m = passedByUser.get(uid) || new Map()
      const passedCount = published.filter((q) => m.has(String(q._id))).length
      const eligible = published.length > 0 && passedCount === published.length
      const earnedAt = eligible
        ? new Date(Math.max(...published.map((q) => new Date(m.get(String(q._id))).getTime())))
        : null

      return {
        userId: uid,
        name: u ? u.name : 'Deleted student',
        email: u ? u.email : '',
        attempts: attempts.filter((a) => String(a.userId) === uid).length,
        passedQuizzes: passedCount,
        totalQuizzes: published.length,
        certificate: eligible,
        earnedAt,
        certificateId: eligible
          ? `KARKA-${String(courseId).slice(-6)}-${uid.slice(-6)}`.toUpperCase()
          : '',
      }
    })

    const certificates = students
      .filter((s) => s.certificate)
      .sort((a, b) => new Date(b.earnedAt) - new Date(a.earnedAt))

    res.json({
      success: true,
      courseTitle: course.title,
      summary: {
        quizzes: quizzes.length,
        publishedQuizzes: published.length,
        attempts: attempts.length,
        students: students.length,
        certificates: certificates.length,
      },
      quizzes: quizRows,
      students,
      certificates,
      attempts: attemptRows,
    })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

export { adminCourseQuizReport }