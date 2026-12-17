import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { TutorContext } from '../../context/TutorContext'
import { AppContext } from '../../context/AppContext'

const TutorProfile = () => {
  const { tToken, profileData, setProfileData, getProfileData, backendUrl } =
    useContext(TutorContext)
  const { currency } = useContext(AppContext)

  const [isEdit, setIsEdit] = useState(false)

  // Available checkbox click panna udane backend la save aagum
  const toggleAvailability = async () => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/tutor/change-availability',
        {},
        { headers: { tToken } }
      )
      if (data.success) {
        toast.success(data.message)
        getProfileData()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      
      toast.error(error.response?.data?.message || error.message)
    }
  }

  const updateProfile = async () => {
    try {
      const updateData = {
        fees: profileData.fees,
        about: profileData.about,
        address: profileData.address,
      }
      const { data } = await axios.post(
        backendUrl + '/api/tutor/update-profile',
        updateData,
        { headers: { tToken } }
      )
      if (data.success) {
        toast.success(data.message)
        setIsEdit(false)
        getProfileData()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      
      toast.error(error.response?.data?.message || error.message)
    }
  }

  useEffect(() => {
    if (tToken) {
      getProfileData()
    }
  }, [tToken])

  return (
    profileData && (
      <div>
        <div className='flex flex-col gap-4 m-5'>
          
          <div>
            <img
              className='bg-gradient-to-br from-blue-600 to-emerald-400 w-full sm:max-w-64 rounded-lg shadow-md'
              src={profileData.image}
              alt=''
            />
          </div>

          
          <div className='flex-1 border border-emerald-100 border-t-4 border-t-emerald-500 rounded-lg p-8 py-7 bg-white shadow-sm'>
            
            <p className='flex items-center gap-2 text-3xl font-medium text-blue-900'>
              {profileData.name}
            </p>
            <div className='flex items-center gap-2 mt-1 text-blue-700'>
              <p>
                {profileData.degree} - {profileData.subject}
              </p>
              <button className='py-0.5 px-2 border border-emerald-400 bg-emerald-50 text-emerald-700 text-xs rounded-full'>
                {profileData.experience}
              </button>
            </div>

            
            <div>
              <p className='flex items-center gap-1 text-sm font-semibold text-emerald-600 mt-3'>
                About:
              </p>
              <p className='text-sm text-gray-600 max-w-[700px] mt-1'>
                {profileData.about}
              </p>
            </div>

            
            <p className='text-gray-600 font-medium mt-4'>
              Session fee:{' '}
              <span className='text-emerald-600 font-semibold'>
                {currency}{' '}
                {isEdit ? (
                  <input
                    type='number'
                    className='border border-emerald-300 rounded px-1 w-24 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-400'
                    onChange={(e) =>
                      setProfileData((prev) => ({ ...prev, fees: e.target.value }))
                    }
                    value={profileData.fees}
                  />
                ) : (
                  profileData.fees
                )}
              </span>
            </p>

            
            <div className='flex gap-2 py-2'>
              <p className='text-sm font-semibold text-emerald-600'>Institution:</p>
              <p className='text-sm'>
                {profileData.institution}
                <br />
                {profileData.country}
              </p>
            </div>

            
            <div className='flex gap-2 py-2'>
              <p className='text-sm font-semibold text-emerald-600'>Address:</p>
              <div className='text-sm'>
                {isEdit ? (
                  <div className='flex flex-col gap-1'>
                    <input
                      type='text'
                      placeholder='Address line 1'
                      className='border border-emerald-300 rounded px-2 py-0.5 w-64 focus:outline-none focus:ring-2 focus:ring-emerald-400'
                      value={profileData.address?.line1 || ''}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, line1: e.target.value },
                        }))
                      }
                    />
                    <input
                      type='text'
                      placeholder='Address line 2'
                      className='border border-emerald-300 rounded px-2 py-0.5 w-64 focus:outline-none focus:ring-2 focus:ring-emerald-400'
                      value={profileData.address?.line2 || ''}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, line2: e.target.value },
                        }))
                      }
                    />
                  </div>
                ) : (
                  <p>
                    {profileData.address?.line1 || '-'}
                    <br />
                    {profileData.address?.line2}
                  </p>
                )}
              </div>
            </div>

            
            <div className='flex gap-1 pt-2'>
              <input
                id='available'
                type='checkbox'
                className='accent-emerald-500'
                checked={!!profileData.available}
                onChange={toggleAvailability}
              />
              <label htmlFor='available' className='cursor-pointer'>Available</label>
            </div>

            
            {isEdit ? (
              <button
                onClick={updateProfile}
                className='px-8 py-1.5 bg-gradient-to-r from-emerald-500 to-blue-600 text-white text-sm rounded-full mt-5 hover:opacity-90 transition-all'
              >
                Save
              </button>
            ) : (
              <button
                onClick={() => setIsEdit(true)}
                className='px-8 py-1.5 bg-gradient-to-r from-emerald-500 to-blue-600 text-white text-sm rounded-full mt-5 hover:opacity-90 transition-all'
              >
                Edit
              </button>
            )}
          </div>
        </div>
      </div>
    )
  )
}

export default TutorProfile