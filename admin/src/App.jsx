import React, { useContext } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AdminContext } from './context/AdminContext'
import { TutorContext } from './context/TutorContext'
import Login from './pages/Login'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Admin/Dashboard'
import AllSessions from './pages/Admin/AllSessions'
import AddTutor from './pages/Admin/AddTutor'
import TutorList from './pages/Admin/TutorList'
import UsersList from './pages/Admin/UsersList'
import TutorMeet from "./pages/Tutor/TutorMeet";
import TutorCourses from './pages/Tutor/TutorCourses'
import AdminQuizTab from './pages/Admin/AdminQuizTab'

import TutorDashboard from './pages/Tutor/TutorDashboard'
import TutorProfile from './pages/Tutor/TutorProfile'
import TutorSessions from './pages/Tutor/TutorSessions'
import AdminCourses from './pages/Admin/AdminCourses'

const App = () => {

    const { aToken } = useContext(AdminContext)
    const { tToken } = useContext(TutorContext)

    return aToken || tToken ? (
        <div className='bg-[#F8F9FD]'>
            <ToastContainer />
            <Navbar />
            <div className='flex items-start'>
                <Sidebar />
                <Routes>
                    
                    <Route path='/' element={<Navigate to={aToken ? '/admin-dashboard' : '/tutor-dashboard'} />} />

                    
                    <Route path='/admin-dashboard' element={<Dashboard />} />
                    <Route path='/all-sessions' element={<AllSessions />} />
                    <Route path='/add-tutor' element={<AddTutor />} />
                    <Route path='/tutor-list' element={<TutorList />} />
                    <Route path='/users-list' element={<UsersList />} />

                    
                    <Route path='/tutor-dashboard' element={<TutorDashboard />} />
                    <Route path='/tutor-sessions' element={<TutorSessions />} />
                    <Route path='/tutor-profile' element={<TutorProfile />} />
                    <Route path="/tutor-meet/:sessionId" element={<TutorMeet />} />
                    <Route path='/tutor-courses' element={<TutorCourses />} />
                    <Route path='/admin-courses' element={<AdminCourses />} />
                    <Route path='/admin-quiz' element={<AdminQuizTab />} />
                </Routes>
            </div>
        </div>
    ) : (
        <>
            <Login />
            <ToastContainer />
        </>
    )
}

export default App