import mongoose from 'mongoose'

const sessionReviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    userName: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: '' },
  },
  { timestamps: true }
)

const courseSessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: String, default: '' }, 
    time: { type: String, default: '' }, 
    recordingUrl: { type: String, default: '' },
    notesUrl: { type: String, default: '' },
    reviews: [sessionReviewSchema], 
  },
  { timestamps: true }
)

const moduleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    recordingUrl: { type: String, default: '' },
    notesUrl: { type: String, default: '' },
    sessions: [courseSessionSchema],
  },
  { timestamps: true }
)

const doubtSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    text: { type: String, required: true },
    reply: { type: String, default: '' },
    replyCreatedAt: { type: Date },
  },
  { timestamps: true }
)

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    tagline: { type: String, default: '' },
    badge: { type: String, default: '' },
    bgImage: { type: String, default: '' },
    description: { type: String, default: '' },
    subject: { type: String, default: '' },
    price: { type: Number, default: 0, min: 0 },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    tutorId: { type: mongoose.Schema.Types.ObjectId, ref: 'tutor', required: true },
    modules: [moduleSchema],
    enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'user' }],
    visibility: { type: String, enum: ['everyone', 'selected'], default: 'everyone' },
    isActive: { type: Boolean, default: true },
    adminDisabled: { type: Boolean, default: false }, 
    doubts: [doubtSchema],
  },
  { timestamps: true }
)

const courseModel = mongoose.models.course || mongoose.model('course', courseSchema)

export default courseModel