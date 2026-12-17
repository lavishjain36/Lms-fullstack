import React, { useContext, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AdminContext } from '../../context/AdminContext'

const UsersList = () => {
  const { aToken, backendUrl, users, getAllUsers, toggleUserStatus } = useContext(AdminContext)

  useEffect(() => {
    if (aToken) getAllUsers()
  }, [aToken])

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`"${name}" account-a permanent-a delete panna venuma? Avanga active sessions cancel aagum.`)) return
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/delete-user',
        { userId: id },
        { headers: { aToken } }
      )
      if (data.success) {
        toast.success(data.message)
        getAllUsers()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const cols = 'grid-cols-[0.4fr_1.5fr_2fr_2fr_2fr_0.7fr_1fr_1.8fr]'

  return (
    <div className='m-5 w-full max-w-7xl'>
      <p className='mb-3 text-lg font-medium'>All Students</p>
      <div className='bg-white border rounded text-sm max-h-[80vh] overflow-auto'>
        <div className={`hidden sm:grid ${cols} py-3 px-6 border-b font-medium gap-2`}>
          <p>#</p><p>Name</p><p>Email</p><p>Subjects</p><p>Tutors</p>
          <p>Sessions</p><p>Status</p><p>Action</p>
        </div>

        {users.map((u, i) => (
          <div key={u._id} className={`grid ${cols} items-center py-3 px-6 border-b hover:bg-gray-50 gap-2`}>
            <p>{i + 1}</p>
            <p className='truncate'>{u.name}</p>
            <p className='truncate'>{u.email}</p>
            <p>
              {u.subjects?.length
                ? u.subjects.join(', ')
                : <span className='text-gray-400'>Not enrolled yet</span>}
            </p>
            <p>{u.tutors?.length ? u.tutors.join(', ') : '-'}</p>
            <p>{u.sessionCount || 0}</p>

            <p className={u.isActive === false ? 'text-red-500' : 'text-green-600'}>
              {u.isActive === false ? 'Deactivated' : 'Active'}
            </p>

            <div className='flex items-center gap-2'>
              <button
                onClick={() => toggleUserStatus(u._id)}
                className='text-xs border px-3 py-1 rounded-full hover:bg-primary hover:text-white transition-all'
              >
                {u.isActive === false ? 'Activate' : 'Deactivate'}
              </button>
              <button
                onClick={() => handleDeleteUser(u._id, u.name)}
                className='text-xs border border-red-400 text-red-500 px-3 py-1 rounded-full hover:bg-red-500 hover:text-white transition-all'
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default UsersList