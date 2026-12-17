import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import cancelIcon from '../../assets/assets_admin/cancel_icon.svg'

const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const slotDateFormat = (slotDate) => {
  const [d, m, y] = String(slotDate).split('_')
  return `${d} ${months[Number(m)]} ${y}`
}

const statusOf = (item) => {
  if (item.cancelled) return { label: 'Cancelled', cls: 'text-red-500' }
  if (item.isCompleted) return { label: 'Completed', cls: 'text-green-600' }
  if (item.payment) return { label: 'Paid', cls: 'text-blue-600' }
  return { label: 'Pending', cls: 'text-amber-600' }
}

const GRID = 'sm:grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr_1fr]'

const AllSessions = () => {
  const { aToken, sessions, getAllSessions, cancelSession } = useContext(AdminContext)
  const { calculateAge } = useContext(AppContext)

  useEffect(() => {
    if (aToken) getAllSessions()
  }, [aToken])

  return (
    <div className='w-full max-w-6xl m-5'>
      <p className='mb-3 text-lg font-medium'>All Sessions</p>

      <div className='bg-white border rounded text-sm max-h-[80vh] min-h-[60vh] overflow-y-scroll'>

        
        <div className={`hidden sm:grid ${GRID} grid-flow-col py-3 px-6 border-b font-medium`}>
          <p>#</p>
          <p>Student</p>
          <p>Age</p>
          <p>Date &amp; Time</p>
          <p>Tutor</p>
          <p>Fees</p>
          <p>Status</p>
          <p>Actions</p>
        </div>

        
        {sessions.map((item, index) => {
          const status = statusOf(item)
          const canCancel = !item.cancelled && !item.isCompleted

          return (
            <div
              key={item._id}
              className={`flex flex-wrap justify-between max-sm:gap-2 sm:grid ${GRID} items-center text-gray-600 py-3 px-6 border-b hover:bg-gray-50`}
            >
              <p className='max-sm:hidden'>{index + 1}</p>

              <div className='flex items-center gap-2'>
                <img className='w-8 h-8 rounded-full object-cover bg-gray-100' src={item.userData?.image} alt='' />
                <p>{item.userData?.name}</p>
              </div>

              <p className='max-sm:hidden'>{calculateAge(item.userData?.dob)}</p>

              <p>{slotDateFormat(item.slotDate)}, {item.slotTime}</p>

              <div className='flex items-center gap-2'>
                <img className='w-8 h-8 rounded-full object-cover bg-gray-100' src={item.tutorData?.image} alt='' />
                <p>{item.tutorData?.name}</p>
              </div>

              <p>₹{item.amount}</p>

              <p className={`text-xs font-medium ${status.cls}`}>{status.label}</p>

              
              {canCancel ? (
                <img
                  onClick={() => {
                    if (window.confirm('Cancel this session?')) cancelSession(item._id)
                  }}
                  className='w-10 cursor-pointer'
                  src={cancelIcon}
                  alt='Cancel session'
                  title='Cancel session'
                />
              ) : (
                <p className='text-xs text-gray-400'>—</p>
              )}
            </div>
          )
        })}

        {sessions.length === 0 && (
          <p className='text-center text-gray-400 py-16'>No sessions yet</p>
        )}
      </div>
    </div>
  )
}

export default AllSessions