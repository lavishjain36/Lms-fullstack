import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const EditCourseModal = ({ course, backendUrl, ttoken, onClose, onSaved }) => {
  const [form, setForm] = useState({
    title: course.title || '',
    tagline: course.tagline || '',
    badge: course.badge || '',
    bgImage: course.bgImage || '',
    subject: course.subject || '',
    description: course.description || '',
    price: course.price ?? 0,
  })
  const [saving, setSaving] = useState(false)

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const save = async () => {
    if (!form.title.trim()) return toast.error('Course title is required')
    if (form.price === '' || Number(form.price) < 0) return toast.error('Enter a valid price')

    setSaving(true)
    try {
      const { data } = await axios.post(
        backendUrl + '/api/tutor/update-course',
        { courseId: course._id, ...form },
        { headers: { ttoken } }
      )
      if (data.success) {
        toast.success(data.message)
        onSaved()
        onClose()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setSaving(false)
    }
  }

  const input = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500'

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
      <div className='w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl'>
        <div className='flex items-center justify-between'>
          <h2 className='text-lg font-bold text-gray-900'>Edit course</h2>
          <button onClick={onClose} className='text-gray-400 hover:text-gray-700'>✕</button>
        </div>

        <div className='mt-4 space-y-3'>
          <div>
            <label className='text-xs font-medium text-gray-600'>Title</label>
            <input name='title' value={form.title} onChange={change} className={input} />
          </div>
          <div>
            <label className='text-xs font-medium text-gray-600'>Tagline</label>
            <input name='tagline' value={form.tagline} onChange={change} className={input} />
          </div>
          <div className='grid grid-cols-2 gap-3'>
            <div>
              <label className='text-xs font-medium text-gray-600'>Badge</label>
              <input name='badge' value={form.badge} onChange={change} className={input} />
            </div>
            <div>
              <label className='text-xs font-medium text-gray-600'>Subject</label>
              <input name='subject' value={form.subject} onChange={change} className={input} />
            </div>
          </div>
          <div>
            <label className='text-xs font-medium text-gray-600'>Price (₹) , 0 means free</label>
            <input
              name='price'
              type='number'
              min='0'
              value={form.price}
              onChange={change}
              className={input}
            />
          </div>
          <div>
            <label className='text-xs font-medium text-gray-600'>Banner image URL</label>
            <input name='bgImage' value={form.bgImage} onChange={change} className={input} />
          </div>
          <div>
            <label className='text-xs font-medium text-gray-600'>Description</label>
            <textarea
              name='description'
              rows={4}
              value={form.description}
              onChange={change}
              className={input}
            />
          </div>
        </div>

        <div className='mt-5 flex justify-end gap-3'>
          <button onClick={onClose} className='rounded-lg border border-gray-300 px-4 py-2 text-sm'>
            Cancel
          </button>
          <button
            onClick={save}
            disabled={saving}
            className='rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60'
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EditCourseModal