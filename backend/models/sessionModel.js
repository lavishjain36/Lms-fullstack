import mongoose from 'mongoose'
import jwt from 'jsonwebtoken' 

const sessionSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    tutorId: { type: String, required: true },
    slotDate: { type: String, required: true },
    slotTime: { type: String, required: true },
    userData: { type: Object, required: true },
    duration: { type: Number, default: 30 },
    tutorData: { type: Object, required: true },
    amount: { type: Number, required: true },
    date: { type: Number, required: true },
    cancelled: { type: Boolean, default: false },
    payment: { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false },
    recordingUrl: { type: String, default: "" },
    notesUrl: { type: String, default: "" },
})

const sessionModel = mongoose.models.session || mongoose.model('session', sessionSchema)

export const getTutorMeet = async (req, res) => {
    try {
        const { sessionId } = req.params
        const tutorId = req.body.tutorId 

        const session = await sessionModel.findById(sessionId)
        if (!session || String(session.tutorId) !== String(tutorId)) {
            return res.json({ success: false, message: 'Session not found' })
        }
        if (session.cancelled) {
            return res.json({ success: false, message: 'This session was cancelled' })
        }

        const appId = process.env.JAAS_APP_ID
        const roomName = `karka-${sessionId}`
        const displayName = session.tutorData?.name || 'Tutor'
        const now = Math.floor(Date.now() / 1000)

        const token = jwt.sign(
            {
                aud: 'jitsi',
                iss: 'chat',
                sub: appId,
                room: roomName,
                iat: now,
                nbf: now - 10,
                exp: now + 60 * 60 * 3,
                context: {
                    user: { id: String(tutorId), name: displayName, moderator: 'true' },
                    features: { recording: 'false', livestreaming: 'false' },
                },
            },
            process.env.JAAS_PRIVATE_KEY.replace(/\\n/g, '\n'),
            { algorithm: 'RS256', header: { kid: process.env.JAAS_KEY_ID } }
        )

        res.json({ success: true, appId, roomName, jwt: token, displayName })
    } catch (error) {
        
        res.json({ success: false, message: error.message })
    }
}

export default sessionModel