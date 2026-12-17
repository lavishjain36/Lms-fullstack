import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  type: { type: String, enum: ['single', 'multiple'], default: 'single' },
  options: {
    type: [String],
    validate: [(arr) => arr.length >= 2, 'A question needs at least 2 options'],
  },
  correctOptions: {
    type: [Number], 
    validate: [(arr) => arr.length >= 1, 'Select at least one correct option'],
  },
  marks: { type: Number, default: 1, min: 1 },
  explanation: { type: String, default: '' }, 
})

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    tutorId: { type: mongoose.Schema.Types.ObjectId, ref: 'tutor', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'course', required: true },
    questions: [questionSchema],

    duration: { type: Number, default: 10 },        
    passPercentage: { type: Number, default: 40 },
    maxAttempts: { type: Number, default: 1 },    
    negativeMarks: { type: Number, default: 0 },  
    shuffleQuestions: { type: Boolean, default: false },
    showAnswers: { type: Boolean, default: true },  

    totalMarks: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft' },
  },
  { timestamps: true }
)


quizSchema.pre('save', function () {
  this.totalMarks = this.questions.reduce((sum, q) => sum + q.marks, 0)
})


quizSchema.methods.toStudentView = function () {
  const quiz = this.toObject()
  quiz.questions = quiz.questions.map(({ correctOptions, explanation, ...rest }) => rest)
  return quiz
}


quizSchema.methods.grade = function (answers = []) {
  let score = 0

  this.questions.forEach((q, i) => {
    const chosen = [...(answers[i] || [])].sort()
    const correct = [...q.correctOptions].sort()

    if (chosen.length === 0) return 

    const isCorrect = chosen.length === correct.length && chosen.every((v, k) => v === correct[k])
    score += isCorrect ? q.marks : -this.negativeMarks
  })

  score = Math.max(score, 0)
  const percentage = this.totalMarks ? Math.round((score / this.totalMarks) * 100) : 0

  return {
    score,
    totalMarks: this.totalMarks,
    percentage,
    passed: percentage >= this.passPercentage,
  }
}

const quizModel = mongoose.models.quiz || mongoose.model('quiz', quizSchema)

export default quizModel