import React, { useContext } from 'react'
import axios from 'axios'
import { TutorContext } from '../../context/TutorContext'
import VideoMeet from '../../components/VideoMeet'

const TutorMeet = () => {
  const { tToken, backendUrl } = useContext(TutorContext)

  // VideoMeet expects: { success, appId, roomName, jwt, displayName, message }
  const loadMeet = async (sessionId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/tutor/meet-token',
        { sessionId },
        { headers: { tToken } }
      )
      return data
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.message,
      }
    }
  }

  return <VideoMeet loadMeet={loadMeet} leavePath='/tutor-sessions' />
}

export default TutorMeet