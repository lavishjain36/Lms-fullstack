import mongoose from 'mongoose'
const coursePaymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'course', required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    orderId: { type: String, default: '' },  
    paymentId: { type: String, default: '' }, 
  },
  { timestamps: true }
)
coursePaymentSchema.index({ courseId: 1, status: 1 })

const coursePaymentModel =
  mongoose.models.coursePayment || mongoose.model('coursePayment', coursePaymentSchema)

export default coursePaymentModel