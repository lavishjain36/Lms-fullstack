import jwt from 'jsonwebtoken'
import tutorModel from '../models/tutorModel.js'

const authTutor = async (req, res, next) => {
  try {
    const { ttoken } = req.headers
    if (!ttoken) {
      return res.json({ success: false, message: 'Please log in first' })
    }

    const decoded = jwt.verify(ttoken, process.env.JWT_SECRET)

    const tutor = await tutorModel.findById(decoded.id).select('isActive')
    if (!tutor || tutor.isActive === false) {
      return res.json({ success: false, message: 'Account deactivated' })
    }

    req.tutorId = decoded.id
    if (!req.body) req.body = {}
    req.body.tutorId = decoded.id 

    next()
  } catch (error) {
    
    res.json({ success: false, message: 'Session expired, please log in again' })
  }
}

export default authTutor