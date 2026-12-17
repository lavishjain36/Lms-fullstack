import React, { useContext, useEffect, useState } from 'react'
import { AdminContext } from '../../context/AdminContext'
import tutorIcon from '../../assets/assets_admin/tutor_icon.png'
import sessionIcon from '../../assets/assets_admin/session_icon.png'
import studentIcon from '../../assets/assets_admin/student_icon.png'
import cancelIcon from '../../assets/assets_admin/cancel_icon.svg'
import listIcon from '../../assets/assets_admin/list_icon.svg'

const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const slotDateFormat = (slotDate) => {
  if (!slotDate) return ''
  const [d, m, y] = String(slotDate).split('_')
  return `${d} ${months[Number(m)] || ''} ${y}`
}

const Dashboard = () => {
  const { aToken, dashData, getDashData, cancelSession } = useContext(AdminContext)
  const [lastRefreshed, setLastRefreshed] = useState(new Date())

  useEffect(() => {
    if (aToken) {
      getDashData()
    }
  
    const interval = setInterval(() => {
      if (aToken) {
        getDashData()
        setLastRefreshed(new Date())
      }
    }, 15000)
    return () => clearInterval(interval)
  }, [aToken])

  if (!dashData) return <div className='p-6 text-slate-500'>Loading dashboard analytics...</div>

  const cards = [
    { icon: tutorIcon, count: dashData.tutors || 0, label: 'Active Tutors', bg: 'bg-indigo-50 border-indigo-100' },
    { icon: sessionIcon, count: dashData.sessions || 0, label: 'Total Sessions', bg: 'bg-teal-50 border-teal-100' },
    { icon: studentIcon, count: dashData.students || 0, label: 'Enrolled Students', bg: 'bg-amber-50 border-amber-100' },
  ]

  return (
    <div className='m-5 w-full max-w-7xl space-y-6'>
      
      <div className='flex flex-wrap items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm'>
        <div>
          <h1 className='text-xl font-bold text-slate-800'>Platform Overview & Real-Time Tracking</h1>
          <p className='text-xs text-slate-500 mt-1'>Monitor student registrations, tutor activities, and session bookings.</p>
        </div>
        <div className='flex items-center gap-2 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200'>
          <span className='h-2 w-2 rounded-full bg-emerald-500 animate-pulse' />
          Auto-refreshing every 15s (Last synced: {lastRefreshed.toLocaleTimeString()})
        </div>
      </div>

      
      <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
        {cards.map((c) => (
          <div
            key={c.label}
            className={`flex items-center gap-4 bg-white p-6 rounded-2xl border ${c.bg} shadow-sm hover:scale-[1.02] transition-all`}
          >
            <img className='w-14 h-14 object-contain' src={c.icon} alt='' />
            <div>
              <p className='text-2xl font-bold text-slate-800'>{c.count}</p>
              <p className='text-xs text-slate-500 font-medium uppercase tracking-wide'>{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      
      <div className='bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden'>
        <div className='flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100'>
          <div className='flex items-center gap-2.5'>
            <img className='w-5' src={listIcon} alt='' />
            <p className='font-bold text-slate-800'>Recent Activity & Latest Sessions</p>
          </div>
          <span className='text-xs text-slate-400'>Live updates from platform database</span>
        </div>

        <div className='divide-y divide-slate-100'>
          {(dashData.latestSessions || []).map((item) => (
            <div key={item._id} className='flex items-center px-6 py-4 gap-4 hover:bg-slate-50 transition'>
              <img className='rounded-full w-10 h-10 object-cover bg-slate-100 border' src={item.tutorData?.image || tutorIcon} alt='' />

              <div className='flex-1 text-sm'>
                <p className='text-slate-900 font-semibold'>{item.tutorData?.name || 'Tutor'}</p>
                <p className='text-xs text-slate-500 mt-0.5'>
                  Student: <span className='font-medium text-slate-700'>{item.userData?.name || 'Student'}</span> · {slotDateFormat(item.slotDate)}, {item.slotTime}
                </p>
              </div>

              {item.cancelled ? (
                <span className='text-red-600 bg-red-50 px-3 py-1 rounded-full text-xs font-semibold'>Cancelled</span>
              ) : item.isCompleted ? (
                <span className='text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full text-xs font-semibold'>Completed</span>
              ) : (
                <div className='flex items-center gap-3'>
                  <span className='text-amber-700 bg-amber-50 px-3 py-1 rounded-full text-xs font-semibold'>Scheduled</span>
                  <button
                    onClick={() => {
                      if (window.confirm('Cancel this session?')) cancelSession(item._id)
                    }}
                    className='p-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition'
                    title='Cancel session'
                  >
                    <img className='w-4 h-4' src={cancelIcon} alt='Cancel' />
                  </button>
                </div>
              )}
            </div>
          ))}

          {(!dashData.latestSessions || dashData.latestSessions.length === 0) && (
            <p className='text-center text-slate-400 py-12 text-sm'>No recent sessions tracked yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard