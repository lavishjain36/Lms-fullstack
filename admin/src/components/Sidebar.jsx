import React, { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { AdminContext } from '../context/AdminContext'
import { TutorContext } from '../context/TutorContext'
import homeIcon from '../assets/assets_admin/home_icon.svg'
import sessionIcon from '../assets/assets_admin/session_icon.png'
import tutorIcon from '../assets/assets_admin/tutor_icon.png'
import listIcon from '../assets/assets_admin/list_icon.svg'

const Sidebar = () => {

    const { aToken } = useContext(AdminContext)
    const { tToken } = useContext(TutorContext)

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${isActive ? 'bg-teal-50 border-r-4 border-teal-500' : ''}`

    return (
        <div className='min-h-screen bg-white border-r'>
            {aToken && (
                <ul className='text-[#515151] mt-5'>
                    <NavLink className={linkClass} to='/admin-dashboard'>
                        <img className='w-5' src={homeIcon} alt='' />
                        <p className='hidden md:block'>Dashboard</p>
                    </NavLink>
                    <NavLink className={linkClass} to='/all-sessions'>
                        <img className='w-5' src={sessionIcon} alt='' />
                        <p className='hidden md:block'>Sessions</p>
                    </NavLink>
                    <NavLink className={linkClass} to='/add-tutor'>
                        <img className='w-5' src={tutorIcon} alt='' />
                        <p className='hidden md:block'>Add Tutor</p>
                    </NavLink>
                    <NavLink className={linkClass} to='/tutor-list'>
                        <img className='w-5' src={listIcon} alt='' />
                        <p className='hidden md:block'>Tutors List</p>
                    </NavLink>
                    <NavLink className={linkClass} to='/users-list'>
  <img className='w-5' src={listIcon} alt='' />
  <p className='hidden md:block'>Students</p>
</NavLink>
<NavLink className={linkClass} to='/admin-courses'>
  <p>📖</p>
  <p className='hidden md:block'>Manage Courses</p>
</NavLink>
                </ul>
            )}

            {tToken && (
                <ul className='text-[#515151] mt-5'>
                    <NavLink className={linkClass} to='/tutor-dashboard'>
                        <img className='w-5' src={homeIcon} alt='' />
                        <p className='hidden md:block'>Dashboard</p>
                    </NavLink>
                    <NavLink className={linkClass} to='/tutor-sessions'>
                        <img className='w-5' src={sessionIcon} alt='' />
                        <p className='hidden md:block'>Sessions</p>
                    </NavLink>
                    <NavLink className={linkClass} to='/tutor-profile'>
                        <img className='w-5' src={listIcon} alt='' />
                        <p className='hidden md:block'>Profile</p>
                    </NavLink>
                    <NavLink
  className={({ isActive }) =>
    `flex items-center gap-3 py-3.5 px-3 md:px-9 md:min-w-72 cursor-pointer ${
      isActive ? 'bg-[#F2F3FF] border-r-4 border-primary' : ''
    }`
  }
  to={'/tutor-courses'}
>
  <p>📚</p>
  <p className='hidden md:block'>Courses</p>
</NavLink>

                </ul>
            )}
        </div>
    )
}

export default Sidebar