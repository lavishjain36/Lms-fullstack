import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  tutorId:   { type: mongoose.Schema.Types.ObjectId, ref: 'tutor', required: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'session', required: true, unique: true }, // one review per session
  rating:    { type: Number, min: 1, max: 5, required: true },
  comment:   { type: String, default: '', maxlength: 500 },
}, { timestamps: true })

const reviewModel = mongoose.models.review || mongoose.model('review', reviewSchema)

export default reviewModel