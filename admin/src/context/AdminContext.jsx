import { createContext, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

export const AdminContext = createContext()

const AdminContextProvider = (props) => {
  const [aToken, setAToken] = useState(localStorage.getItem('aToken') ? localStorage.getItem('aToken') : '')
  const [tutors, setTutors] = useState([])
  const [sessions, setSessions] = useState([])
  const [dashData, setDashData] = useState(false)
  const [users, setUsers] = useState([])
  const [adminCourses, setAdminCourses] = useState([]) 

  const backendUrl = import.meta.env.VITE_BACKEND_URL

 
  const getAllTutors = async () => {
    try {
      const { data } = await axios.post(backendUrl + '/api/admin/all-tutors', {}, { headers: { aToken } })
      if (data.success) setTutors(data.tutors)
      else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const changeAvailability = async (tutorId) => {
    const tutor = tutors.find((t) => t._id === tutorId)
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/change-availability',
        { tutorId },
        { headers: { aToken } }
      )
      if (data.success) {
        const nowAvailable = !tutor?.available
        const name = tutor?.name || 'Tutor'
        toast.dismiss()
        if (nowAvailable) toast.success(`${name} is now Available`)
        else toast.info(`${name} is now Unavailable`)
        getAllTutors()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const toggleTutorStatus = async (tutorId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/toggle-tutor',
        { tutorId },
        { headers: { aToken } }
      )
      if (data.success) {
        toast.dismiss()
        toast.success(data.message)
        getAllTutors()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

 
  const getAllUsers = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/admin/all-users', { headers: { aToken } })
      if (data.success) setUsers(data.users)
      else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const toggleUserStatus = async (userId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/toggle-user',
        { userId },
        { headers: { aToken } }
      )
      if (data.success) {
        toast.dismiss()
        toast.success(data.message)
        getAllUsers()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const getAllSessions = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/admin/sessions', { headers: { aToken } })
      if (data.success) setSessions(data.sessions)
      else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const cancelSession = async (sessionId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/cancel-session',
        { sessionId },
        { headers: { aToken } }
      )
      if (data.success) {
        toast.success(data.message)
        getAllSessions()
        getDashData()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const getDashData = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/admin/dashboard', { headers: { aToken } })
      if (data.success) setDashData(data.dashData)
      else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const getAllAdminCourses = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/admin/courses', { headers: { aToken } })
      if (data.success) setAdminCourses(data.courses || [])
      else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const toggleAdminCourseStatus = async (courseId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/toggle-course-status',
        { courseId },
        { headers: { aToken } }
      )
      if (data.success) {
        toast.success(data.message)
        getAllAdminCourses()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const value = {
    aToken, setAToken,
    backendUrl,
    tutors, getAllTutors,
    changeAvailability,
    toggleTutorStatus,
    users, getAllUsers, toggleUserStatus,
    sessions, setSessions,
    getAllSessions,
    cancelSession,
    dashData, setDashData,
    getDashData,
    adminCourses, setAdminCourses,
    getAllAdminCourses,
    toggleAdminCourseStatus,
  }

  return (
    <AdminContext.Provider value={value}>
      {props.children}
    </AdminContext.Provider>
  )
}

export default AdminContextProvider