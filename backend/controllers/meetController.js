import jwt from 'jsonwebtoken'
import sessionModel from '../models/sessionModel.js'
import userModel from '../models/userModel.js'
import tutorModel from '../models/tutorModel.js'

const MIN = 60 * 1000
const HOUR = 60 * MIN
const STUDENT_JOIN_BEFORE = 15 * MIN
const TUTOR_JOIN_BEFORE = 30 * MIN  

const toTimestamp = (slotDate, slotTime) => {
  const [d, m, y] = String(slotDate).split('_').map(Number)
  const match = /(\d+):(\d+)\s*(am|pm)/i.exec(slotTime || '')
  if (!match) return 0
  let h = Number(match[1]) % 12
  if (match[3].toLowerCase() === 'pm') h += 12
  return Date.UTC(y, m - 1, d, h, Number(match[2])) - 5.5 * HOUR
}
const makeToken = ({ roomName, name, email, id, isModerator, nbf, exp }) => {
  const appId = process.env.JAAS_APP_ID
  const privateKey = process.env.JAAS_PRIVATE_KEY.replace(/\\n/g, '\n')

  return jwt.sign(
    {
      aud: 'jitsi',
      iss: 'chat',
      sub: appId,
      room: roomName,
      nbf: Math.floor(nbf / 1000),
      exp: Math.floor(exp / 1000),
      context: {
        user: {
          id: String(id),
          name,
          email: email || '',
          moderator: isModerator ? 'true' : 'false',
        },
        features: {
          recording: isModerator ? 'true' : 'false',
          livestreaming: 'false',
          'screen-sharing': 'true',
        },
      },
    },
    privateKey,
    { algorithm: 'RS256', header: { kid: `${appId}/${process.env.JAAS_KEY_ID}`, typ: 'JWT' } }
  )
}

const buildMeet = async (req, res, role) => {
  try {

    const sessionId = req.params.sessionId || req.body.sessionId || req.query.sessionId
    const session = await sessionModel.findById(sessionId)
    if (!session) return res.json({ success: false, message: 'Session not found' })

    const userId = req.body.userId || req.userId
    const tutorId = req.body.tutorId || req.body.tutId || req.tutorId

    let person
    let personId
    if (role === 'student') {
      if (!userId || String(session.userId) !== String(userId)) {
        return res.json({ success: false, message: 'Unauthorized action' })
      }
      personId = userId
      person = await userModel.findById(userId).select('name email')
    } else {
      if (!tutorId || String(session.tutorId) !== String(tutorId)) {
        return res.json({ success: false, message: 'Unauthorized action' })
      }
      personId = tutorId
      person = await tutorModel.findById(tutorId).select('name email')
    }

    if (session.cancelled) return res.json({ success: false, message: 'This session was cancelled' })
    if (!session.payment) return res.json({ success: false, message: 'Payment is pending for this session' })

    const start = toTimestamp(session.slotDate, session.slotTime)
    const end = start + HOUR
    const joinBefore = role === 'student' ? STUDENT_JOIN_BEFORE : TUTOR_JOIN_BEFORE
    const now = Date.now()

    if (now < start - joinBefore) {
      return res.json({
        success: false,
        tooEarly: true,
        startTime: start,
        message: `The class room opens ${joinBefore / MIN} minutes before the session starts`,
      })
    }
    if (now > end) {
      return res.json({ success: false, message: 'This session has ended' })
    }

    const displayName = person?.name || (role === 'student' ? 'Student' : 'Tutor')
    const roomName = `karka-${session._id}`
    const token = makeToken({
      roomName,
      name: displayName,
      email: person?.email,
      id: personId,
      isModerator: role === 'tutor',
      nbf: start - joinBefore - MIN,
      exp: end + 15 * MIN,
    })

    return res.json({
      success: true,
      appId: process.env.JAAS_APP_ID,
      roomName,
      jwt: token,
      displayName,
      startTime: start,
    })
  } catch (error) {
    
    return res.json({ success: false, message: error.message })
  }
}

export const studentMeet = (req, res) => buildMeet(req, res, 'student')
export const tutorMeet = (req, res) => buildMeet(req, res, 'tutor')

export const tutorMeetToken = tutorMeet
export const userMeetToken = studentMeet
export const studentMeetToken = studentMeet
