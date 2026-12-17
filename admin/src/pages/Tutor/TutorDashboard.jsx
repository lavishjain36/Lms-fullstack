import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { TutorContext } from '../../context/TutorContext'
import { AppContext } from '../../context/AppContext'

const IconBox = ({ children }) => (
  <div className='w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-400 flex items-center justify-center text-white shrink-0 shadow-md'>
    {children}
  </div>
)

const TutorDashboard = () => {
  const { tToken, dashData, getDashData, backendUrl } = useContext(TutorContext)
  const { slotDateFormat, currency } = useContext(AppContext)
  const [tutorCourses, setTutorCourses] = useState([])

  const fetchTutorCourses = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/tutor/my-courses', {
        headers: { tToken },
      })
      if (data.success) {
        setTutorCourses(data.courses || [])
      }
    } catch (error) {
      
    }
  }

  useEffect(() => {
    if (tToken) {
      getDashData()
      fetchTutorCourses()
    }
  }, [tToken])

  return (
    dashData && (
      <div className='m-6 w-full max-h-[92vh] overflow-y-auto pr-2 space-y-6'>
        
        <div className='bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4'>
          <div>
            <h1 className='text-2xl font-bold text-slate-900'>Instructor Earnings & Analytics Dashboard</h1>
            <p className='text-xs font-medium text-slate-500 mt-0.5'>Track session earnings, course revenues, and student enrollments in real-time.</p>
          </div>
          <div className='flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200 shadow-sm'>
            <span className='h-2 w-2 rounded-full bg-emerald-500 animate-pulse' />
            Live Sync Active
          </div>
        </div>

        
        <div className='grid gap-5 sm:grid-cols-3'>
          <div className='flex items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all'>
            <IconBox>
              <svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <circle cx='12' cy='12' r='9' />
                <path d='M9 8h6M9 12h6M10 8c3 0 3 4 0 4l4 4' />
              </svg>
            </IconBox>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                {currency} {dashData.earnings || 0}
              </p>
              <p className='text-xs font-semibold text-emerald-600 uppercase tracking-wide mt-0.5'>Total Earnings</p>
            </div>
          </div>

          <div className='flex items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all'>
            <IconBox>
              <svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <rect x='3' y='5' width='18' height='16' rx='2' />
                <path d='M16 3v4M8 3v4M3 11h18' />
              </svg>
            </IconBox>
            <div>
              <p className='text-2xl font-bold text-slate-900'>{dashData.sessions || 0}</p>
              <p className='text-xs font-semibold text-indigo-600 uppercase tracking-wide mt-0.5'>Total Sessions</p>
            </div>
          </div>

          <div className='flex items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all'>
            <IconBox>
              <svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <circle cx='12' cy='8' r='4' />
                <path d='M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7' />
              </svg>
            </IconBox>
            <div>
              <p className='text-2xl font-bold text-slate-900'>{dashData.students || 0}</p>
              <p className='text-xs font-semibold text-amber-600 uppercase tracking-wide mt-0.5'>Unique Students</p>
            </div>
          </div>
        </div>

        
        <div className='bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden'>
          <div className='flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100'>
            <div className='flex items-center gap-2.5'>
              <span className='text-lg'>📚</span>
              <p className='font-bold text-slate-900 text-sm'>Course Earnings & Enrolled Students Tracking</p>
            </div>
            <span className='text-xs text-slate-400'>Masterclass Revenue</span>
          </div>
          <div className='p-6 grid gap-4 sm:grid-cols-2'>
            {tutorCourses.map((course) => {
              const enrolledCount = course.enrolledStudents?.length || 0
              const courseRevenue = enrolledCount * (course.price || 0)
              return (
                <div key={course._id} className='border rounded-xl p-4 bg-slate-50/50 flex justify-between items-center shadow-sm'>
                  <div>
                    <span className='text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full'>{course.subject || 'Course'}</span>
                    <p className='font-bold text-slate-900 text-sm mt-1.5'>{course.title}</p>
                    <p className='text-xs text-slate-500 mt-0.5'>Price: <b>{currency}{course.price || 0}</b> · Enrolled: <b className='text-indigo-600'>{enrolledCount} students</b></p>
                  </div>
                  <div className='text-right'>
                    <p className='text-xs text-slate-400'>Revenue</p>
                    <p className='text-base font-bold text-emerald-600'>{currency}{courseRevenue.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              )
            })}
            {tutorCourses.length === 0 && (
              <p className='text-xs text-slate-400 col-span-2 text-center py-6'>No courses created yet.</p>
            )}
          </div>
        </div>

        
        <div className='bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden'>
          <div className='flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100'>
            <div className='flex items-center gap-2.5'>
              <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#4f46e5' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' />
              </svg>
              <p className='font-bold text-slate-900 text-sm'>Latest Session Bookings</p>
            </div>
            <span className='text-xs text-slate-400'>Recent student activities</span>
          </div>

          <div className='divide-y divide-slate-100'>
            {dashData.latestSessions && dashData.latestSessions.length > 0 ? (
              dashData.latestSessions.map((item, index) => (
                <div
                  key={item._id || index}
                  className='flex items-center px-6 py-4 gap-4 hover:bg-slate-50 transition'
                >
                  <img
                    className='rounded-full w-10 h-10 object-cover bg-slate-100 border'
                    src={item.userData?.image || ''}
                    alt=''
                  />
                  <div className='flex-1 text-sm min-w-0'>
                    <p className='text-slate-900 font-semibold truncate'>
                      {item.userData?.name || 'Student'}
                    </p>
                    <p className='text-xs text-slate-500 mt-0.5'>{slotDateFormat(item.slotDate)}</p>
                  </div>

                  {item.cancelled ? (
                    <span className='text-red-600 bg-red-50 px-3 py-1 rounded-full text-xs font-semibold'>Cancelled</span>
                  ) : item.isCompleted ? (
                    <span className='text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full text-xs font-semibold'>Completed</span>
                  ) : (
                    <span className='text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full text-xs font-semibold'>Upcoming</span>
                  )}
                </div>
              ))
            ) : (
              <p className='text-center text-slate-400 py-12 text-sm'>No bookings recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    )
  )
}

export default TutorDashboard