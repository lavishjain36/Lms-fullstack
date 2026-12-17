import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TutorContext } from '../../context/TutorContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets_admin/assets'
import axios from 'axios'
import { toast } from 'react-toastify'

const GRID = 'grid-cols-[0.5fr_1.8fr_1fr_0.8fr_1.8fr_0.8fr_1.8fr]'

const TutorSessions = () => {
  const { tToken, sessions, getSessions, completeSession, cancelSession, backendUrl } =
    useContext(TutorContext)
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext)
  const navigate = useNavigate()

  // Inline state for managing recording / meet links input per session
  const [linkInputs, setLinkInputs] = useState({})
  const [savingId, setSavingId] = useState(null)

  useEffect(() => {
    if (tToken) {
      getSessions()
    }
  }, [tToken])

  // Handle saving recording link or meeting URL manually
  const handleSaveRecordingLink = async (sessionId) => {
    const url = linkInputs[sessionId]
    if (!url || !url.trim()) {
      return toast.warn('Please enter a valid video or recording link')
    }

    try {
      setSavingId(sessionId)
      const { data } = await axios.post(
        backendUrl + '/api/tutor/upload-recording',
        { sessionId, recordingUrl: url.trim() },
        { headers: { tToken } }
      )

      if (data.success) {
        toast.success('Recording link sent to student successfully!')
        getSessions()
        setLinkInputs({ ...linkInputs, [sessionId]: '' })
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className='w-full max-w-7xl m-5'>
      <div className='flex items-center justify-between mb-5'>
        <div>
          <h1 className='text-2xl font-semibold text-slate-900'>Manage Live Sessions</h1>
          <p className='text-xs text-slate-500 mt-0.5'>Start live classes, track bookings, and share recording links manually with students.</p>
        </div>
      </div>

      <div className='bg-white border border-slate-200 rounded-2xl shadow-sm text-sm overflow-hidden'>
        
        <div className={`max-sm:hidden grid ${GRID} gap-2 py-3.5 px-6 border-b bg-slate-50 font-semibold text-slate-700 text-xs uppercase tracking-wider`}>
          <p>#</p>
          <p>Student Details</p>
          <p>Payment</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Fees</p>
          <p className='text-center'>Actions & Recordings</p>
        </div>

        
        {sessions && sessions.length > 0 ? (
          [...sessions].reverse().map((item, index) => (
            <div
              key={item._id || index}
              className={`flex flex-wrap justify-between max-sm:gap-4 max-sm:text-base sm:grid ${GRID} gap-2 items-center text-slate-600 py-4 px-6 border-b hover:bg-slate-50/70 transition`}
            >
              <p className='max-sm:hidden font-medium text-slate-400'>{index + 1}</p>

              
              <div className='flex items-center gap-3 min-w-0'>
                <img
                  className='w-9 h-9 rounded-full object-cover shrink-0 bg-slate-100 ring-2 ring-slate-100'
                  src={item.userData?.image || 'https://via.placeholder.com/150'}
                  alt=''
                />
                <div className='min-w-0'>
                  <p className='truncate font-semibold text-slate-900' title={item.userData?.name}>
                    {item.userData?.name}
                  </p>
                  <p className='truncate text-xs text-slate-400'>{item.userData?.email}</p>
                </div>
              </div>

              
              <div>
                <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full border ${item.payment ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                  {item.payment ? 'Online Paid' : 'Cash / Pending'}
                </span>
              </div>

              <p className='max-sm:hidden font-medium'>{calculateAge(item.userData?.dob)} yrs</p>

              
              <div>
                <p className='font-medium text-slate-800'>{slotDateFormat(item.slotDate)}</p>
                <p className='text-xs text-indigo-600 font-semibold'>🕒 {item.slotTime}</p>
              </div>

              
              <p className='font-semibold text-slate-900'>
                {currency}{item.amount}
              </p>

              
              {item.cancelled ? (
                <span className='text-red-500 text-xs font-semibold px-3 py-1 rounded-full bg-red-50 border border-red-100 w-fit'>Cancelled</span>
              ) : item.isCompleted ? (
                <div className='flex flex-col gap-1.5'>
                  <span className='text-emerald-600 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 w-fit'>Completed</span>
                  {item.recordingUrl ? (
                    <a href={item.recordingUrl} target='_blank' rel='noreferrer' className='text-[11px] text-indigo-600 underline font-medium truncate max-w-[180px]' title={item.recordingUrl}>
                      🔗 View Shared Recording
                    </a>
                  ) : (
                    <span className='text-[11px] text-slate-400 italic'>No recording attached</span>
                  )}
                </div>
              ) : (
                <div className='flex flex-col gap-2.5 py-1'>
                  
                  <div className='flex items-center gap-2'>
                    <button
                      onClick={() => navigate('/tutor-meet/' + item._id)}
                      className='px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white font-medium text-xs shadow-sm hover:bg-indigo-700 transition flex items-center gap-1.5 shrink-0'
                    >
                      <span className='h-2 w-2 rounded-full bg-amber-400 animate-pulse' />
                      Start Class
                    </button>

                    <button
                      onClick={() => completeSession(item._id)}
                      title='Mark as Completed'
                      className='p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition'
                    >
                      <img className='w-4 h-4' src={assets.tick_icon} alt='Complete' />
                    </button>

                    <button
                      onClick={() => cancelSession(item._id)}
                      title='Cancel Session'
                      className='p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition'
                    >
                      <img className='w-4 h-4' src={assets.cancel_icon} alt='Cancel' />
                    </button>
                  </div>

                  
                  <div className='flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-slate-200'>
                    <input
                      type='text'
                      placeholder='Paste recording URL...'
                      value={linkInputs[item._id] || ''}
                      onChange={(e) => setLinkInputs({ ...linkInputs, [item._id]: e.target.value })}
                      className='w-full bg-white text-xs px-2.5 py-1 rounded-lg border border-slate-200 outline-none focus:border-indigo-500'
                    />
                    <button
                      onClick={() => handleSaveRecordingLink(item._id)}
                      disabled={savingId === item._id}
                      className='bg-slate-900 text-white text-[11px] px-3 py-1 rounded-lg font-medium hover:bg-slate-800 shrink-0 disabled:opacity-50'
                    >
                      {savingId === item._id ? 'Sending...' : 'Send'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className='text-center py-16 text-slate-400'>
            <p className='text-3xl mb-2'>📭</p>
            <p className='font-medium'>No booked sessions found</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default TutorSessions