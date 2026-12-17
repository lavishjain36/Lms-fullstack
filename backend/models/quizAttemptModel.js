import mongoose from 'mongoose'

const attemptSchema = new mongoose.Schema(
  {
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'quiz', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    attemptNumber: { type: Number, default: 1 },
    answers: [[Number]],                
    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },
    timeTaken: { type: Number, default: 0 }, 
  },
  { timestamps: true }
)

attemptSchema.index({ quizId: 1, userId: 1 })

const quizAttemptModel = mongoose.models.quizAttempt || mongoose.model('quizAttempt', attemptSchema)

export default quizAttemptModel