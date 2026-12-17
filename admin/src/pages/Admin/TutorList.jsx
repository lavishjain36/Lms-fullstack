import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AdminContext } from '../../context/AdminContext'

const TutorsList = () => {
  const { tutors, aToken, backendUrl, getAllTutors, changeAvailability, toggleTutorStatus } = useContext(AdminContext)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    if (aToken) {
      getAllTutors()
    }
  }, [aToken])

  const handleDelete = async (id) => {
    if (!window.confirm('Indha tutor account-a permanent-a delete panna venuma?')) return
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/delete-tutor',
        { tutorId: id },
        { headers: { aToken } }
      )
      if (data.success) {
        toast.success(data.message)
        setSelectedId(null)
        getAllTutors()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className='m-2 sm:m-5 w-full min-w-0 max-h-[90vh] overflow-y-auto rounded-2xl bg-gradient-to-b from-indigo-50/70 to-white p-4 sm:p-6 border border-indigo-100'>
      <h1 className='text-lg sm:text-xl font-semibold text-slate-800'>
        All Tutors
        <span className='block mt-1 h-0.5 w-12 rounded-full bg-indigo-500' />
      </h1>

      <div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 pt-5 sm:pt-6'>
        {tutors.map((item) => {
          const isSelected = selectedId === item._id
          const isDeactivated = item.isActive === false

          return (
            <div
              key={item._id}
              onClick={() => setSelectedId(isSelected ? null : item._id)}
              className={`min-w-0 rounded-2xl overflow-hidden group cursor-pointer border transition-all duration-300 active:scale-[0.98] flex flex-col
                ${isDeactivated ? 'opacity-60' : ''}
                ${isSelected
                  ? 'bg-gradient-to-b from-indigo-50 to-white border-indigo-500 ring-2 ring-indigo-400/40 shadow-xl shadow-indigo-200/60 -translate-y-1'
                  : 'bg-white border-indigo-100 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100 hover:border-indigo-300'
                }`}
            >
              
              <div className='w-full aspect-[4/5] overflow-hidden bg-gradient-to-b from-slate-100 to-slate-200'>
                <img
                  className={`w-full h-full object-cover object-top transition-transform duration-500 ${isSelected ? 'scale-105' : 'group-hover:scale-105'}`}
                  src={item.image}
                  alt={item.name}
                  loading='lazy'
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = '/default-tutor.png'
                  }}
                />
              </div>

              <div className={`p-4 border-t-2 transition-colors duration-300 ${isSelected ? 'border-indigo-600' : 'border-indigo-500'}`}>
                <p className='text-slate-800 text-base sm:text-lg font-semibold truncate'>{item.name}</p>
                <p className='text-indigo-600 text-sm font-medium tracking-wide truncate'>{item.subject}</p>

                <div className='mt-3 flex items-center gap-2 text-sm'>
                  <input
                    type='checkbox'
                    checked={!!item.available}
                    onChange={() => changeAvailability(item._id)}
                    onClick={(e) => e.stopPropagation()}
                    className='w-4 h-4 accent-indigo-600 cursor-pointer'
                  />
                  <p className={item.available ? 'text-emerald-600 font-medium' : 'text-slate-400'}>
                    {item.available ? 'Available' : 'Unavailable'}
                  </p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleTutorStatus(item._id)
                  }}
                  className={`mt-3 w-full text-xs font-medium border px-3 py-2 rounded-full transition-all ${
                    isDeactivated
                      ? 'text-red-500 border-red-300 hover:bg-red-50'
                      : 'text-emerald-600 border-emerald-300 hover:bg-emerald-50'
                  }`}
                >
                  {isDeactivated ? 'Deactivated · Activate' : 'Active · Deactivate'}
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(item._id)
                  }}
                  className='mt-2 w-full text-xs font-medium border border-red-400 text-red-500 px-3 py-2 rounded-full transition-all hover:bg-red-500 hover:text-white'
                >
                  Delete Account
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TutorsList