import quizModel from '../models/quizModel.js'
import quizAttemptModel from '../models/quizAttemptModel.js'
import courseModel from '../models/courseModel.js'
import userModel from '../models/userModel.js'


export const generateAIQuiz = async (req, res) => {
    try {
        const { courseId, topic, numberOfQuestions = 5 } = req.body
        const tutorId = req.tutorId

        if (!topic || !courseId) {
            return res.json({ success: false, message: "Course ID and topic are required" })
        }

        const course = await courseModel.findOne({ _id: courseId, tutorId })
        if (!course) {
            return res.json({ success: false, message: "Course not found or unauthorized" })
        }

        const formattedTopic = topic.trim()
        let generatedQuestions = []

        if (formattedTopic.toLowerCase().includes('react') || formattedTopic.toLowerCase().includes('hooks')) {
            generatedQuestions = [
                {
                    text: "What is the primary purpose of useState in React?",
                    options: ["To manage component state", "To fetch data from API", "To style components", "To handle routing"],
                    correctOptions: [0],
                    marks: 1,
                    explanation: "useState is a React Hook that lets you add state to functional components."
                },
                {
                    text: "Which hook is used for side effects in functional components?",
                    options: ["useMemo", "useEffect", "useCallback", "useRef"],
                    correctOptions: [1],
                    marks: 1,
                    explanation: "useEffect lets you perform side effects in function components."
                },
                {
                    text: "Are hooks supported inside class components?",
                    options: ["Yes", "No", "Only in special cases", "Depends on React version"],
                    correctOptions: [1],
                    marks: 1,
                    explanation: "Hooks do not work inside classes — they let you use React without classes."
                },
                {
                    text: "What does useRef hook return?",
                    options: ["A state variable", "A mutable object with a current property", "A function", "An array of elements"],
                    correctOptions: [1],
                    marks: 1,
                    explanation: "useRef returns a mutable ref object whose .current property is initialized."
                },
                {
                    text: "Which of the following is a rule of Hooks?",
                    options: ["Call hooks at the top level", "Call hooks inside loops", "Call hooks inside conditions", "Call hooks in normal JavaScript functions"],
                    correctOptions: [0],
                    marks: 1,
                    explanation: "Only call Hooks at the top level to ensure hooks are called in the same order on every render."
                }
            ]
        } else {
            generatedQuestions = [
                {
                    text: `What is the fundamental concept behind ${formattedTopic}?`,
                    options: ["Core theoretical framework", "Random estimation", "Unrelated phenomenon", "Obsolete practice"],
                    correctOptions: [0],
                    marks: 1,
                    explanation: `Understanding the core theoretical framework is essential for mastering ${formattedTopic}.`
                },
                {
                    text: `Which of the following best describes the application of ${formattedTopic}?`,
                    options: ["Problem solving & optimization", "Data deletion", "Hardware overclocking", "Manual computation only"],
                    correctOptions: [0],
                    marks: 1,
                    explanation: "It is primarily applied in structural problem solving and optimization."
                },
                {
                    text: `What is a key factor to consider when working with ${formattedTopic}?`,
                    options: ["Efficiency and accuracy", "Network latency", "Color contrast", "Font size"],
                    correctOptions: [0],
                    marks: 1,
                    explanation: "Efficiency and analytical accuracy are critical success factors."
                },
                {
                    text: `Which tool or method is commonly used in ${formattedTopic}?`,
                    options: ["Standard analytical models", "Deprecated protocols", "Random guesswork", "Static spreadsheets"],
                    correctOptions: [0],
                    marks: 1,
                    explanation: "Standard analytical models provide reliable frameworks."
                },
                {
                    text: `Why is understanding ${formattedTopic} important for professionals?`,
                    options: ["It builds strong foundations and advanced skills", "It is mandatory by law", "It slows down development", "It has no practical use"],
                    correctOptions: [0],
                    marks: 1,
                    explanation: "It builds strong foundational knowledge and advanced problem-solving capabilities."
                }
            ]
        }

        const selectedQuestions = generatedQuestions.slice(0, Number(numberOfQuestions) || 5)
        const totalMarks = selectedQuestions.reduce((sum, q) => sum + q.marks, 0)

        const newQuiz = await quizModel.create({
            courseId,
            tutorId,
            title: `Quiz: ${formattedTopic}`,
            duration: 10,
            passPercentage: 40,
            maxAttempts: 1,
            questions: selectedQuestions,
            totalMarks,
            status: 'published',
        })

        res.json({ 
            success: true, 
            message: "AI Quiz generated successfully!", 
            quiz: newQuiz 
        })
    } catch (error) {
        
        res.json({ success: false, message: error.message })
    }
}


const createQuiz = async (req, res) => {
  try {
    const { courseId, title, description, duration, passPercentage, maxAttempts, questions } = req.body

    const course = await courseModel.findOne({ _id: courseId, tutorId: req.tutorId })
    if (!course) return res.json({ success: false, message: 'Course not found' })
    if (!title?.trim()) return res.json({ success: false, message: 'Quiz title is required' })
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.json({ success: false, message: 'Add at least one question' })
    }

    const clean = []
    for (const [i, q] of questions.entries()) {
      const options = (q.options || []).map((o) => String(o).trim())
      const correct = (q.correctOptions || []).map(Number)
      if (!q.text?.trim()) return res.json({ success: false, message: `Question ${i + 1} text is empty` })
      if (options.length < 2 || options.some((o) => !o)) {
        return res.json({ success: false, message: `Fill all options of question ${i + 1}` })
      }
      if (!correct.length || correct.some((c) => c < 0 || c >= options.length)) {
        return res.json({ success: false, message: `Select the correct answer of question ${i + 1}` })
      }
      clean.push({
        text: q.text.trim(),
        options,
        correctOptions: correct,
        marks: Math.max(Number(q.marks) || 1, 1),
        explanation: (q.explanation || '').trim(),
      })
    }

    const totalMarks = clean.reduce((sum, q) => sum + q.marks, 0)

    const quiz = await quizModel.create({
      courseId,
      tutorId: req.tutorId,
      title: title.trim(),
      description: (description || '').trim(),
      duration: Math.max(Number(duration) || 10, 1),
      passPercentage: Math.min(Math.max(Number(passPercentage) || 40, 1), 100),
      maxAttempts: Math.max(Number(maxAttempts) || 0, 0),
      questions: clean,
      totalMarks,
      status: 'published',
    })

    res.json({ success: true, message: 'Quiz published', quiz })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const listTutorQuizzes = async (req, res) => {
  try {
    const quizzes = await quizModel
      .find({ courseId: req.params.courseId, tutorId: req.tutorId })
      .sort({ createdAt: -1 })
      .lean()

    const rows = []
    for (const q of quizzes) {
      const attempts = await quizAttemptModel.countDocuments({ quizId: q._id })
      rows.push({
        _id: q._id,
        title: q.title,
        status: q.status,
        questionCount: q.questions.length,
        totalMarks: q.totalMarks,
        duration: q.duration,
        passPercentage: q.passPercentage,
        attempts,
      })
    }
    res.json({ success: true, quizzes: rows })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const setQuizStatus = async (req, res) => {
  try {
    const { quizId, status } = req.body
    if (!['draft', 'published', 'closed'].includes(status)) {
      return res.json({ success: false, message: 'Invalid status' })
    }
    const quiz = await quizModel.findOneAndUpdate({ _id: quizId, tutorId: req.tutorId }, { status })
    if (!quiz) return res.json({ success: false, message: 'Quiz not found' })
    res.json({ success: true, message: `Quiz ${status}` })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const deleteQuiz = async (req, res) => {
  try {
    const { quizId } = req.body
    const quiz = await quizModel.findOneAndDelete({ _id: quizId, tutorId: req.tutorId })
    if (!quiz) return res.json({ success: false, message: 'Quiz not found' })
    await quizAttemptModel.deleteMany({ quizId })
    res.json({ success: true, message: 'Quiz deleted' })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}


const getAccessibleCourse = async (userId, courseId) => {
  const course = await courseModel
    .findById(courseId)
    .select('title price enrolledStudents tutorId')
    .populate('tutorId', 'name')
    .lean()
  if (!course) return null
  const enrolled = (course.enrolledStudents || []).some((id) => String(id) === String(userId))
  return enrolled || !course.price ? course : null
}

const listCourseQuizzes = async (req, res) => {
  try {
    const course = await getAccessibleCourse(req.userId, req.params.courseId)
    if (!course) return res.json({ success: false, message: 'No access to this course' })

    const quizzes = await quizModel
      .find({ courseId: req.params.courseId, status: 'published' })
      .sort({ createdAt: 1 })
      .lean()

    const attempts = await quizAttemptModel
      .find({ userId: req.userId, quizId: { $in: quizzes.map((q) => q._id) } })
      .lean()

    const rows = quizzes.map((q) => {
      const mine = attempts.filter((a) => String(a.quizId) === String(q._id))
      const best = mine.reduce((b, a) => (!b || a.score > b.score ? a : b), null)
      return {
        _id: q._id,
        title: q.title,
        description: q.description,
        duration: q.duration,
        totalMarks: q.totalMarks,
        passPercentage: q.passPercentage,
        maxAttempts: q.maxAttempts,
        questionCount: q.questions.length,
        attemptsUsed: mine.length,
        bestScore: best ? best.score : null,
        bestPercentage: best ? best.percentage : null,
        passed: mine.some((a) => a.passed),
      }
    })

    res.json({ success: true, quizzes: rows })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const getQuizForStudent = async (req, res) => {
  try {
    const quiz = await quizModel.findOne({ _id: req.params.quizId, status: 'published' })
    if (!quiz) return res.json({ success: false, message: 'Quiz not found' })

    const course = await getAccessibleCourse(req.userId, quiz.courseId)
    if (!course) return res.json({ success: false, message: 'No access to this course' })

    const used = await quizAttemptModel.countDocuments({ quizId: quiz._id, userId: req.userId })
    if (quiz.maxAttempts > 0 && used >= quiz.maxAttempts) {
      return res.json({ success: false, message: 'You have used all attempts for this quiz' })
    }

    res.json({ success: true, quiz: quiz.toStudentView() })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers, timeTaken } = req.body
    const quiz = await quizModel.findOne({ _id: quizId, status: 'published' })
    if (!quiz) return res.json({ success: false, message: 'Quiz not found' })

    const course = await getAccessibleCourse(req.userId, quiz.courseId)
    if (!course) return res.json({ success: false, message: 'No access to this course' })

    const used = await quizAttemptModel.countDocuments({ quizId, userId: req.userId })
    if (quiz.maxAttempts > 0 && used >= quiz.maxAttempts) {
      return res.json({ success: false, message: 'You have used all attempts for this quiz' })
    }

    const safe = (Array.isArray(answers) ? answers : []).map((a) =>
      Array.isArray(a) ? a.map(Number).filter(Number.isInteger) : []
    )
    const result = quiz.grade(safe)

    await quizAttemptModel.create({
      quizId,
      userId: req.userId,
      attemptNumber: used + 1,
      answers: safe,
      ...result,
      timeTaken: Math.max(Number(timeTaken) || 0, 0),
    })

    const review = quiz.showAnswers
      ? quiz.questions.map((q, i) => ({
          text: q.text,
          options: q.options,
          correctOptions: q.correctOptions,
          chosen: safe[i] || [],
          explanation: q.explanation,
        }))
      : null

    res.json({ success: true, result: { ...result, attemptNumber: used + 1, review } })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const courseLeaderboard = async (req, res) => {
  try {
    const course = await getAccessibleCourse(req.userId, req.params.courseId)
    if (!course) return res.json({ success: false, message: 'No access to this course' })

    const quizzes = await quizModel.find({ courseId: req.params.courseId, status: 'published' }).select('totalMarks').lean()
    const totalMarks = quizzes.reduce((n, q) => n + q.totalMarks, 0)

    const attempts = await quizAttemptModel.find({ quizId: { $in: quizzes.map((q) => q._id) } }).lean()

    const best = new Map()
    for (const a of attempts) {
      const u = String(a.userId)
      if (!best.has(u)) best.set(u, new Map())
      const m = best.get(u)
      m.set(String(a.quizId), Math.max(m.get(String(a.quizId)) || 0, a.score))
    }

    const totals = [...best.entries()]
      .map(([userId, m]) => ({ userId, score: [...m.values()].reduce((n, v) => n + v, 0) }))
      .sort((a, b) => b.score - a.score)

    const users = await userModel.find({ _id: { $in: totals.map((t) => t.userId) } }).select('name').lean()
    const nameOf = new Map(users.map((u) => [String(u._id), u.name]))

    const ranked = totals.map((t, i) => ({
      rank: i + 1,
      name: nameOf.get(t.userId) || 'Student',
      score: t.score,
      isMe: t.userId === String(req.userId),
    }))

    res.json({ success: true, totalMarks, top: ranked.slice(0, 10), me: ranked.find((r) => r.isMe) || null })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

const courseCertificate = async (req, res) => {
  try {
    const course = await getAccessibleCourse(req.userId, req.params.courseId)
    if (!course) return res.json({ success: false, message: 'No access to this course' })

    const quizzes = await quizModel.find({ courseId: req.params.courseId, status: 'published' }).select('_id').lean()
    const attempts = await quizAttemptModel
      .find({ userId: req.userId, quizId: { $in: quizzes.map((q) => q._id) }, passed: true })
      .sort({ createdAt: -1 })
      .lean()

    const passedIds = new Set(attempts.map((a) => String(a.quizId)))
    const eligible = quizzes.length > 0 && quizzes.every((q) => passedIds.has(String(q._id)))

    const user = await userModel.findById(req.userId).select('name').lean()

    res.json({
      success: true,
      eligible,
      passed: passedIds.size,
      total: quizzes.length,
      certificate: eligible
        ? {
            studentName: user?.name || 'Student',
            courseTitle: course.title,
            tutorName: course.tutorId?.name || '',
            date: attempts[0].createdAt,
            certificateId: `KARKA-${String(course._id).slice(-6)}-${String(req.userId).slice(-6)}`.toUpperCase(),
          }
        : null,
    })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

export {
  createQuiz,
  listTutorQuizzes,
  setQuizStatus,
  deleteQuiz,
  listCourseQuizzes,
  getQuizForStudent,
  submitQuiz,
  courseLeaderboard,
  courseCertificate,
}