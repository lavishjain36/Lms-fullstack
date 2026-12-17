import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'

const authUser = async (req, res, next) => {
  try {
    const { token } = req.headers
    if (!token) {
      return res.json({ success: false, message: 'Please log in first' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await userModel.findById(decoded.id).select('isActive')
    if (!user || user.isActive === false) {
      return res.json({ success: false, message: 'Account deactivated' })
    }

    req.userId = decoded.id
    next()
  } catch (error) {
    
    res.json({ success: false, message: 'Session expired, please log in again' })
  }
}

export default authUser