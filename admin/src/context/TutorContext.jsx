import { createContext, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

export const TutorContext = createContext()

const TutorContextProvider = (props) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL

  const [tToken, setTToken] = useState(
    localStorage.getItem('tToken') ? localStorage.getItem('tToken') : ''
  )
  const [sessions, setSessions] = useState([])
  const [profileData, setProfileData] = useState(false)
  const [dashData, setDashData] = useState(false)

  const clearTutorSession = () => {
    setTToken('')
    setSessions([])
    setProfileData(false)
    setDashData(false)
    localStorage.removeItem('tToken')
  }

  const handleError = (message) => {
    toast.error(message, { toastId: 'tutor-error' }) 
    if (/expired|invalid|not authorized|login again/i.test(message)) {
      clearTutorSession()
    }
  }

  const getSessions = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/tutor/sessions', {
        headers: { tToken }
      })
      if (data.success) {
        setSessions(data.sessions) 
      } else {
        handleError(data.message)
      }
    } catch (error) {
      
      handleError(error.response?.data?.message || error.message)
    }
  }

  const completeSession = async (sessionId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/tutor/complete-session',
        { sessionId },
        { headers: { tToken } }
      )
      if (data.success) {
        toast.success(data.message)
        getSessions()
      } else {
        handleError(data.message)
      }
    } catch (error) {
      
      handleError(error.response?.data?.message || error.message)
    }
  }

  const cancelSession = async (sessionId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/tutor/cancel-session',
        { sessionId },
        { headers: { tToken } }
      )
      if (data.success) {
        toast.success(data.message)
        getSessions()
      } else {
        handleError(data.message)
      }
    } catch (error) {
      
      handleError(error.response?.data?.message || error.message)
    }
  }

  const getProfileData = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/tutor/profile', {
        headers: { tToken }
      })
      if (data.success) {
        setProfileData(data.profileData)
      } else {
        handleError(data.message)
      }
    } catch (error) {
      
      handleError(error.response?.data?.message || error.message)
    }
  }

  const getDashData = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/tutor/dashboard', {
        headers: { tToken }
      })
      if (data.success) {
        setDashData(data.dashData)
      } else {
        handleError(data.message)
      }
    } catch (error) {
      
      handleError(error.response?.data?.message || error.message)
    }
  }

  const value = {
    tToken,
    setTToken,
    backendUrl,
    sessions,
    setSessions,
    getSessions,
    completeSession,
    cancelSession,
    clearTutorSession,
    profileData,
    setProfileData,
    getProfileData,
    dashData,
    setDashData,
    getDashData,
  }

  return (
    <TutorContext.Provider value={value}>
      {props.children}
    </TutorContext.Provider>
  )
}

export default TutorContextProvider