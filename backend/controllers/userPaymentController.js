import coursePaymentModel from '../models/coursePaymentModel.js'
import sessionModel from '../models/sessionModel.js'

const slotToDate = (slotDate) => {
  const [d, m, y] = String(slotDate || '').split('_').map(Number)
  return d && m && y ? new Date(y, m - 1, d) : null
}

const myCoursePayments = async (req, res) => {
  try {
    const userId = req.userId

    const coursePays = await coursePaymentModel
      .find({ userId, status: 'paid' })
      .populate('courseId', 'title')
      .lean()

    const courseRows = coursePays.map((p) => ({
      _id: String(p._id),
      type: 'Course',
      title: p.courseId ? p.courseId.title : 'Deleted course',
      detail: '',
      amount: p.amount,
      orderId: p.orderId || '',
      paymentId: p.paymentId || '',
      paidAt: p.updatedAt || p.createdAt,
    }))

   
    const sessionPays = await sessionModel.find({ userId, payment: true }).lean()

    const sessionRows = sessionPays.map((s) => ({
      _id: String(s._id),
      type: 'Session',
      title: `Session with ${s.tutorData?.name || 'Tutor'}`,
      detail: `${s.slotDate ? s.slotDate.replaceAll('_', '/') : ''} ${s.slotTime || ''}`.trim(),
      amount: s.amount || 0,
      orderId: s.orderId || s.razorpayOrderId || '',
      paymentId: s.paymentId || s.razorpayPaymentId || '',
      paidAt: s.updatedAt || s.date || slotToDate(s.slotDate) || new Date(),
    }))

    const rows = [...courseRows, ...sessionRows].sort(
      (a, b) => new Date(b.paidAt) - new Date(a.paidAt)
    )
    const total = rows.reduce((n, r) => n + (Number(r.amount) || 0), 0)

    res.json({ success: true, payments: rows, total })
  } catch (error) {
    
    res.json({ success: false, message: error.message })
  }
}

export { myCoursePayments }