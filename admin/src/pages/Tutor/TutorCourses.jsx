import React, { useContext, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { TutorContext } from '../../context/TutorContext'
import TutorQuizManager from './TutorQuizManager'

const emptyForm = { title: '', tagline: '', badge: '', subject: '', bgImage: '', description: '' }
const emptyModule = { title: '', sessions: [{ title: '', recordingUrl: '', notesUrl: '' }] }

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-100'

const Field = ({ label, children, className = '' }) => (
  <div className={className}>
    <label className='mb-1.5 block text-xs font-semibold text-slate-600 uppercase tracking-wider'>{label}</label>
    {children}
  </div>
)

const StatCard = ({ icon, label, value }) => (
  <div className='flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5'>
    <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-2xl shadow-inner'>{icon}</div>
    <div>
      <p className='text-2xl font-bold leading-none text-slate-900'>{value}</p>
      <p className='mt-1 text-xs font-medium text-slate-500 uppercase tracking-wide'>{label}</p>
    </div>
  </div>
)

const TutorDoubtItem = ({ courseId, doubt, refresh }) => {
  const { tToken, backendUrl } = useContext(TutorContext)
  const [replyText, setReplyText] = useState(doubt.reply || '')
  const [submitting, setSubmitting] = useState(false)

  const handleReply = async () => {
    if (!replyText.trim()) return toast.warn('Reply cannot be empty')
    try {
      setSubmitting(true)
      const { data } = await axios.post(
        backendUrl + '/api/tutor/reply-doubt',
        { courseId, doubtId: doubt._id, reply: replyText },
        { headers: { tToken } }
      )
      if (data.success) {
        toast.success(data.message)
        refresh()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 transition-all'>
      <div className='flex items-center justify-between text-xs text-slate-400'>
        <span className='font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full'>Student Question</span>
        <span>{new Date(doubt.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
      </div>
      <p className='text-sm font-semibold text-slate-900 leading-relaxed'>{doubt.text}</p>
      
      <div className='pt-3 border-t border-slate-100 space-y-2.5'>
        <textarea
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder='Type your expert reply here...'
          rows={2}
          className={inputClass}
        />
        <div className='flex justify-end'>
          <button
            onClick={handleReply}
            disabled={submitting}
            className='rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition-all disabled:opacity-50'
          >
            {submitting ? 'Posting...' : doubt.reply ? 'Update Reply' : 'Post Reply'}
          </button>
        </div>
      </div>
    </div>
  )
}

const TutorCourses = () => {
  const { tToken, backendUrl } = useContext(TutorContext)

  const [courses, setCourses] = useState([])
  const [students, setStudents] = useState([])
  const [filter, setFilter] = useState('active')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [creating, setCreating] = useState(false)

  // drawer
  const [openId, setOpenId] = useState(null)
  const [tab, setTab] = useState('content')
  const [mode, setMode] = useState('everyone')
  const [moduleForm, setModuleForm] = useState(emptyModule)
  const [selected, setSelected] = useState([])
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)

  // editing state for modules/sessions inline
  const [editingModuleId, setEditingModuleId] = useState(null)
  const [editModuleData, setEditModuleData] = useState({ title: '', sessions: [] })

  const headers = { headers: { tToken } }
  const openCourse = courses.find((c) => c._id === openId) || null

  const isActive = (c) => c.isActive !== false
  const activeCourses = courses.filter(isActive)
  const archivedCourses = courses.filter((c) => !isActive(c))
  const shownCourses = filter === 'active' ? activeCourses : archivedCourses

  const getCourses = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/tutor/my-courses', headers)
      if (data.success) setCourses(data.courses)
      else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const getStudents = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/tutor/my-students', headers)
      if (data.success) setStudents(data.students)
    } catch (error) {
      
    }
  }

  useEffect(() => {
    if (tToken) {
      getCourses()
      getStudents()
    }
  }, [tToken])

  const stats = useMemo(
    () => ({
      courses: activeCourses.length,
      modules: activeCourses.reduce((n, c) => n + (c.modules?.length || 0), 0),
      students: new Set(activeCourses.flatMap((c) => (c.enrolledStudents || []).map(String))).size,
    }),
    [courses]
  )

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.warn('Course title is required')
    try {
      setCreating(true)
      const { data } = await axios.post(backendUrl + '/api/tutor/create-course', form, headers)
      if (data.success) {
        toast.success(data.message)
        setForm(emptyForm)
        setShowForm(false)
        getCourses()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setCreating(false)
    }
  }

  const openManage = (course) => {
    setOpenId(course._id)
    setMode(course.visibility || 'everyone')
    setTab('content')
    setModuleForm(emptyModule)
    setSearch('')
    setSelected((course.enrolledStudents || []).map(String))
    setEditingModuleId(null)
  }

  const closeManage = () => setOpenId(null)

  const handleSessionFieldChange = (index, field, value) => {
    const updatedSessions = [...moduleForm.sessions]
    updatedSessions[index][field] = value
    setModuleForm({ ...moduleForm, sessions: updatedSessions })
  }

  const addSessionField = () => setModuleForm({ ...moduleForm, sessions: [...moduleForm.sessions, { title: '', recordingUrl: '', notesUrl: '' }] })
  const removeSessionField = (index) => setModuleForm({ ...moduleForm, sessions: moduleForm.sessions.filter((_, i) => i !== index) })

  const handleEditSessionChange = (index, field, value) => {
    const updated = [...editModuleData.sessions]
    updated[index] = { ...updated[index], [field]: value }
    setEditModuleData({ ...editModuleData, sessions: updated })
  }

  const addEditSessionField = () => {
    setEditModuleData({ ...editModuleData, sessions: [...editModuleData.sessions, { title: '', recordingUrl: '', notesUrl: '' }] })
  }

  const removeEditSessionField = (index) => {
    const updated = editModuleData.sessions.filter((_, i) => i !== index)
    setEditModuleData({ ...editModuleData, sessions: updated })
  }

  const handleAddModule = async (e) => {
    e.preventDefault()
    if (!moduleForm.title.trim()) return toast.warn('Module title is required')

    const formattedSessions = moduleForm.sessions.filter((s) => s.title.trim() !== '').map((s) => ({
      title: s.title.trim(),
      recordingUrl: (s.recordingUrl || '').trim(),
      notesUrl: (s.notesUrl || '').trim(),
    }))

    try {
      setBusy(true)
      const { data } = await axios.post(
        backendUrl + '/api/tutor/add-module',
        {
          courseId: openId,
          title: moduleForm.title,
          sessions: formattedSessions,
        },
        headers
      )
      if (data.success) {
        toast.success('Module and sessions added successfully!')
        setModuleForm(emptyModule)
        getCourses()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm('Remove this module?')) return
    try {
      const { data } = await axios.post(backendUrl + '/api/tutor/delete-module', { courseId: openId, moduleId }, headers)
      if (data.success) {
        toast.success(data.message)
        getCourses()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const startEditingModule = (m) => {
    setEditingModuleId(m._id)
    setEditModuleData({
      title: m.title || '',
      sessions: m.sessions ? JSON.parse(JSON.stringify(m.sessions)) : [],
    })
  }

  const handleUpdateModuleInline = async (moduleId) => {
    try {
      setBusy(true)
      const { data } = await axios.post(
        backendUrl + '/api/tutor/update-module',
        { courseId: openId, moduleId, ...editModuleData },
        headers
      )
      if (data.success) {
        toast.success('Module & sessions updated successfully!')
        setEditingModuleId(null)
        getCourses()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update module')
    } finally {
      setBusy(false)
    }
  }

  const handleVisibility = async (visibility) => {
    const previous = mode
    setMode(visibility)
    try {
      setBusy(true)
      const { data } = await axios.post(backendUrl + '/api/tutor/course-visibility', { courseId: openId, visibility }, headers)
      if (data.success) {
        toast.success(data.message)
        getCourses()
      } else {
        setMode(previous)
        toast.error(data.message)
      }
    } catch (error) {
      setMode(previous)
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  const toggleStudent = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const handleShare = async () => {
    try {
      setBusy(true)
      const { data } = await axios.post(backendUrl + '/api/tutor/share-course', { courseId: openId, studentIds: selected }, headers)
      if (data.success) {
        toast.success(data.message)
        getCourses()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  const handleArchive = async (active) => {
    const question = active ? 'Restore this course?' : 'Archive this course?'
    if (!window.confirm(question)) return
    try {
      setBusy(true)
      const { data } = await axios.post(backendUrl + '/api/tutor/course-active', { courseId: openId, isActive: active }, headers)
      if (data.success) {
        toast.success(data.message)
        closeManage()
        getCourses()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  const filteredStudents = students.filter(
    (s) => s.name?.toLowerCase().includes(search.toLowerCase()) || s.email?.toLowerCase().includes(search.toLowerCase())
  )

  const isEveryone = mode === 'everyone'

  return (
    <div className='m-6 w-full max-h-[92vh] overflow-y-auto pr-2'>
      <div className='flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm'>
        <div>
          <h1 className='text-2xl font-bold text-slate-900 tracking-tight'>Masterclass & Course Management</h1>
          <p className='mt-1 text-xs font-medium text-slate-500'>Create courses, upload per-session recordings & notes, and track student feedback seamlessly.</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className='inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition-all duration-200 hover:bg-indigo-700 hover:shadow-lg'
        >
          {showForm ? 'Cancel Creation' : '+ Create New Course'}
        </button>
      </div>

      <div className='mt-6 grid gap-5 sm:grid-cols-3'>
        <StatCard icon='📚' label='Active Courses' value={stats.courses} />
        <StatCard icon='🎥' label='Published Modules' value={stats.modules} />
        <StatCard icon='🎓' label='Enrolled Students' value={stats.students} />
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className='mt-6 grid gap-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:grid-cols-2 animate-fadeIn'>
          <div className='sm:col-span-2 border-b pb-3'>
            <p className='text-lg font-bold text-slate-900'>🚀 Publish a New Masterclass</p>
            <p className='text-xs text-slate-500 mt-0.5'>Fill out the essential course metadata to get started.</p>
          </div>
          <Field label='Course Title *' className='sm:col-span-2'>
            <input name='title' value={form.title} onChange={onChange} placeholder='e.g. Advanced Electromagnetism & Research' className={inputClass} required />
          </Field>
          <Field label='Tagline' className='sm:col-span-2'>
            <input name='tagline' value={form.tagline} onChange={onChange} placeholder='Brief catchy subtitle' className={inputClass} />
          </Field>
          <Field label='Subject'>
            <input name='subject' value={form.subject} onChange={onChange} placeholder='Physics' className={inputClass} />
          </Field>
          <Field label='Badge Tag'>
            <input name='badge' value={form.badge} onChange={onChange} placeholder='Research Level' className={inputClass} />
          </Field>
          <Field label='Cover Image URL' className='sm:col-span-2'>
            <input name='bgImage' value={form.bgImage} onChange={onChange} placeholder='https://images.unsplash.com/...' className={inputClass} />
          </Field>
          <Field label='Course Description' className='sm:col-span-2'>
            <textarea name='description' value={form.description} onChange={onChange} rows={3} placeholder='Detailed curriculum overview...' className={inputClass} />
          </Field>
          <div className='sm:col-span-2 flex justify-end gap-3 pt-3 border-t'>
            <button type='button' onClick={() => setShowForm(false)} className='rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50'>Cancel</button>
            <button type='submit' disabled={creating} className='rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50'>
              {creating ? 'Publishing...' : 'Save & Publish Course'}
            </button>
          </div>
        </form>
      )}

      <div className='mt-8 flex flex-wrap items-center justify-between gap-3'>
        <h2 className='text-xl font-bold text-slate-900'>Your Courses Library</h2>
        <div className='flex gap-1.5 rounded-xl bg-slate-200/70 p-1.5 text-xs font-semibold'>
          {[
            ['active', `Active (${activeCourses.length})`],
            ['archived', `Archived (${archivedCourses.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`rounded-lg px-4 py-2 transition-all duration-200 ${filter === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {shownCourses.length === 0 ? (
        <div className='mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm'>
          <p className='text-4xl'>📘</p>
          <p className='mt-3 font-semibold text-slate-800 text-base'>No courses available</p>
          <p className='text-xs text-slate-400 mt-1'>Create your first masterclass to begin teaching.</p>
        </div>
      ) : (
        <div className='mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
          {shownCourses.map((c) => {
            const everyone = (c.visibility || 'everyone') === 'everyone'
            const archived = !isActive(c)
            return (
              <div
                key={c._id}
                onClick={() => openManage(c)}
                className={`group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-300 hover:border-indigo-300 hover:shadow-xl hover:-translate-y-1 ${archived ? 'opacity-75' : ''}`}
              >
                <div className='relative h-40 bg-gradient-to-br from-indigo-600 to-teal-500 bg-cover bg-center' style={c.bgImage ? { backgroundImage: `url(${c.bgImage})` } : {}}>
                  <div className='absolute inset-0 bg-slate-900/20 group-hover:bg-slate-900/10 transition' />
                  {c.badge && <span className='absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-indigo-700 shadow-sm'>{c.badge}</span>}
                  <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-sm ${archived ? 'bg-amber-500' : everyone ? 'bg-emerald-500' : 'bg-slate-800'}`}>
                    {archived ? 'Archived' : everyone ? 'Public Access' : 'Restricted'}
                  </span>
                </div>
                <div className='p-5'>
                  <p className='font-bold text-slate-900 text-base line-clamp-1 group-text-hover'>{c.title}</p>
                  <p className='mt-1 line-clamp-2 text-xs text-slate-500 leading-relaxed'>{c.tagline || 'Manage modules, recordings & student feedback.'}</p>
                  <div className='mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500'>
                    <span className='bg-slate-100 px-2.5 py-1 rounded-md'>{c.subject || 'General'}</span>
                    <span className='flex items-center gap-1.5 text-indigo-600 font-semibold'>Manage Course →</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      
      {openCourse && (
        <div className='fixed inset-0 z-50 flex justify-end'>
          <div className='absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity' onClick={closeManage} />
          <div className='relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl animate-slideLeft'>
            <div className='flex items-start justify-between gap-4 border-b border-slate-200 px-8 py-6 bg-slate-50/70'>
              <div>
                <span className='text-[11px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full'>Instructor Control Panel</span>
                <h3 className='text-xl font-bold text-slate-900 mt-2'>{openCourse.title}</h3>
              </div>
              <button onClick={closeManage} className='h-9 w-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 font-bold'>✕</button>
            </div>

            <div className='flex gap-6 border-b border-slate-200 px-8 overflow-x-auto bg-white'>
              {[
                ['content', `📚 Modules & Sessions (${openCourse.modules?.length || 0})`],
                ['doubts', `💬 Student Doubts (${openCourse.doubts?.length || 0})`],
                ['quizzes', '📝 Quizzes'],
                ['access', '🔒 Access Control'],
                ['settings', '⚙️ Settings'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`-mb-px border-b-2 py-4 text-sm font-semibold whitespace-nowrap transition-colors ${tab === id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className='flex-1 overflow-y-auto px-8 py-6 space-y-6'>
              {tab === 'content' && (
                <div className='space-y-6'>
                  <div className='space-y-4'>
                    {(openCourse.modules || []).map((m, i) => {
                      const isEditing = editingModuleId === m._id
                      return (
                        <div key={m._id} className='rounded-2xl border border-slate-200 bg-slate-50/60 p-5 shadow-sm transition-all'>
                          <div className='flex items-center justify-between gap-3'>
                            <div className='flex items-center gap-3.5 flex-1'>
                              <span className='flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-sm'>{i + 1}</span>
                              {isEditing ? (
                                <input
                                  value={editModuleData.title}
                                  onChange={(e) => setEditModuleData({ ...editModuleData, title: e.target.value })}
                                  className={`${inputClass} py-1.5`}
                                />
                              ) : (
                                <p className='text-base font-bold text-slate-900'>{m.title}</p>
                              )}
                            </div>
                            <div className='flex gap-2'>
                              {isEditing ? (
                                <>
                                  <button onClick={() => handleUpdateModuleInline(m._id)} className='rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700'>Save</button>
                                  <button onClick={() => setEditingModuleId(null)} className='rounded-xl border px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100'>Cancel</button>
                                </>
                              ) : (
                                <>
                                  <button onClick={() => startEditingModule(m)} className='rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50'>Edit ✏️</button>
                                  <button onClick={() => handleDeleteModule(m._id)} className='rounded-xl border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50'>Remove</button>
                                </>
                              )}
                            </div>
                          </div>

                          {isEditing ? (
                            <div className='mt-4 space-y-3 pl-12'>
                              <label className='block text-xs font-bold text-slate-700 uppercase tracking-wide'>Edit Sessions (Per-Session Recording & Notes)</label>
                              {editModuleData.sessions.map((s, sIdx) => (
                                <div key={sIdx} className='rounded-xl bg-white p-4 border border-slate-200 shadow-sm space-y-3'>
                                  <div className='flex gap-2 items-center'>
                                    <input
                                      value={s.title || ''}
                                      onChange={(e) => handleEditSessionChange(sIdx, 'title', e.target.value)}
                                      placeholder={`Session ${sIdx + 1} title`}
                                      className={inputClass}
                                    />
                                    <button
                                      type='button'
                                      onClick={() => removeEditSessionField(sIdx)}
                                      className='rounded-xl border border-red-200 p-3 text-red-500 hover:bg-red-50 font-bold'
                                    >
                                      ✕
                                    </button>
                                  </div>
                                  <input
                                    value={s.recordingUrl || ''}
                                    onChange={(e) => handleEditSessionChange(sIdx, 'recordingUrl', e.target.value)}
                                    placeholder='Recording video URL (YouTube / Cloudinary)...'
                                    className={inputClass}
                                  />
                                  <input
                                    value={s.notesUrl || ''}
                                    onChange={(e) => handleEditSessionChange(sIdx, 'notesUrl', e.target.value)}
                                    placeholder='PDF Notes URL...'
                                    className={inputClass}
                                  />
                                </div>
                              ))}
                              <button
                                type='button'
                                onClick={addEditSessionField}
                                className='text-xs font-bold text-indigo-600 hover:underline pt-1 inline-block'
                              >
                                + Add another session topic
                              </button>
                            </div>
                          ) : (
                            <div className='mt-4 pl-12 space-y-3'>
                              <p className='text-xs font-bold text-slate-400 uppercase tracking-wider'>Sessions, Recordings, Notes & Student Ratings</p>
                              {m.sessions?.map((s, sIdx) => (
                                <div key={s._id || sIdx} className='rounded-xl bg-white border border-slate-200 p-4 text-xs space-y-2.5 shadow-sm'>
                                  <div className='flex justify-between font-bold text-slate-900 text-sm'>
                                    <span>Class {sIdx + 1}: {s.title}</span>
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${s.recordingUrl ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                                      {s.recordingUrl ? '🎥 Recording Ready' : '⏳ Pending Recording'}
                                    </span>
                                  </div>
                                  <p className='text-xs text-slate-500 truncate'><b>Recording:</b> {s.recordingUrl || 'Not uploaded yet'}</p>
                                  <p className='text-xs text-slate-500 truncate'><b>Notes:</b> {s.notesUrl || 'Not uploaded yet'}</p>

                                  
                                  {s.reviews && s.reviews.length > 0 ? (
                                    <div className='mt-3 pt-3 border-t border-slate-100 space-y-2 bg-amber-50/50 p-3 rounded-xl border border-amber-200/50'>
                                      <p className='text-xs font-bold text-amber-900'>⭐ Student Feedback & Ratings ({s.reviews.length}):</p>
                                      {s.reviews.map((rev, rIdx) => (
                                        <div key={rIdx} className='bg-white p-2.5 rounded-xl border border-amber-200 text-xs flex justify-between items-center shadow-sm'>
                                          <div>
                                            <span className='font-bold text-slate-900'>{rev.userName || 'Student'}: </span>
                                            <span className='text-slate-600'>{rev.comment}</span>
                                          </div>
                                          <span className='text-amber-500 font-bold tracking-wider'>{'⭐'.repeat(rev.rating)}</span>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className='text-xs text-slate-400 italic mt-1'>No student reviews for this session yet.</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  <form onSubmit={handleAddModule} className='mt-6 space-y-4 rounded-2xl bg-slate-50 p-6 border border-slate-200 shadow-sm'>
                    <div className='border-b pb-2'>
                      <p className='text-base font-bold text-slate-900'>➕ Add New Module & Per-Session Recordings</p>
                      <p className='text-xs text-slate-500'>Organize your curriculum into structured chapters.</p>
                    </div>
                    <input
                      value={moduleForm.title}
                      onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                      placeholder='Module Title e.g. Module 1: Fields'
                      className={inputClass}
                      required
                    />
                    <div className='space-y-3'>
                      <label className='text-xs font-bold text-slate-700 uppercase tracking-wide block'>Sessions (With Individual Recording & Notes Links)</label>
                      {moduleForm.sessions.map((s, idx) => (
                        <div key={idx} className='rounded-xl bg-white p-4 border border-slate-200 shadow-sm space-y-3'>
                          <div className='flex gap-2 items-center'>
                            <input
                              value={s.title}
                              onChange={(e) => handleSessionFieldChange(idx, 'title', e.target.value)}
                              placeholder={`Session ${idx + 1} title`}
                              className={inputClass}
                              required
                            />
                            {moduleForm.sessions.length > 1 && (
                              <button type='button' onClick={() => removeSessionField(idx)} className='rounded-xl border border-red-200 px-3.5 py-3 text-red-500 hover:bg-red-50 font-bold'>✕</button>
                            )}
                          </div>
                          <input
                            value={s.recordingUrl}
                            onChange={(e) => handleSessionFieldChange(idx, 'recordingUrl', e.target.value)}
                            placeholder='Recording video URL for this session...'
                            className={inputClass}
                          />
                          <input
                            value={s.notesUrl}
                            onChange={(e) => handleSessionFieldChange(idx, 'notesUrl', e.target.value)}
                            placeholder='PDF Notes URL for this session...'
                            className={inputClass}
                          />
                        </div>
                      ))}
                      <button type='button' onClick={addSessionField} className='text-xs font-bold text-indigo-600 hover:underline pt-1 inline-block'>+ Add another session</button>
                    </div>

                    <button type='submit' disabled={busy} className='w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 transition-all'>
                      Publish Module & Sessions
                    </button>
                  </form>
                </div>
              )}

              {tab === 'doubts' && (
                <div className='space-y-4'>
                  <p className='text-base font-bold text-slate-900'>💬 Student Doubts & Clarifications</p>
                  {(!openCourse.doubts || openCourse.doubts.length === 0) ? (
                    <div className='text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-300'>
                      <p className='text-3xl'>💬</p>
                      <p className='text-sm font-semibold text-slate-700 mt-2'>No doubts posted yet</p>
                      <p className='text-xs text-slate-400 mt-0.5'>Student questions regarding this course will appear here.</p>
                    </div>
                  ) : (
                    openCourse.doubts.map((d) => (
                      <TutorDoubtItem key={d._id} courseId={openCourse._id} doubt={d} refresh={getCourses} />
                    ))
                  )}
                </div>
              )}

              {tab === 'quizzes' && <TutorQuizManager courseId={openCourse._id} />}

              {tab === 'access' && (
                <div className='space-y-5'>
                  <div>
                    <p className='text-base font-bold text-slate-900'>🔒 Control Course Visibility & Access</p>
                    <p className='text-xs text-slate-500 mt-0.5'>Choose who can view and enroll in this masterclass.</p>
                  </div>
                  <div className='grid gap-4 sm:grid-cols-2'>
                    {[
                      ['everyone', '🌍', 'Everyone', 'Public access for all users on the platform'],
                      ['selected', '🔒', 'Selected / Paid Students', 'Restricted access for granted students only'],
                    ].map(([id, icon, title, desc]) => {
                      const active = id === 'everyone' ? isEveryone : !isEveryone
                      return (
                        <button
                          key={id}
                          onClick={() => handleVisibility(id)}
                          className={`rounded-2xl border p-5 text-left transition-all duration-200 ${active ? 'border-indigo-600 bg-indigo-50/60 shadow-md ring-4 ring-indigo-100' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                        >
                          <span className='text-2xl'>{icon}</span>
                          <p className='mt-3 text-base font-bold text-slate-900'>{title}</p>
                          <p className='mt-1 text-xs text-slate-500 leading-relaxed'>{desc}</p>
                        </button>
                      )
                    })}
                  </div>

                  {!isEveryone && (
                    <div className='mt-6 rounded-2xl border border-slate-200 p-6 bg-slate-50/50 space-y-4'>
                      <div className='flex items-center justify-between'>
                        <p className='text-sm font-bold text-slate-900'>Select Enrolled / Paid Students ({selected.length})</p>
                        <button onClick={() => setSelected(students.map((s) => String(s._id)))} className='text-xs font-bold text-indigo-600 hover:underline'>Select All</button>
                      </div>
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder='Search student by name or email...'
                        className={inputClass}
                      />
                      <div className='max-h-60 space-y-2 overflow-y-auto pr-1'>
                        {filteredStudents.map((s) => {
                          const id = String(s._id)
                          const checked = selected.includes(id)
                          return (
                            <label key={id} className={`flex items-center gap-3 rounded-xl border p-3.5 cursor-pointer transition-all ${checked ? 'border-indigo-500 bg-indigo-50/70 shadow-sm' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                              <input type='checkbox' checked={checked} onChange={() => toggleStudent(id)} className='h-4 w-4 accent-indigo-600 rounded' />
                              <div>
                                <p className='text-sm font-bold text-slate-900'>{s.name}</p>
                                <p className='text-xs text-slate-500'>{s.email}</p>
                              </div>
                            </label>
                          )
                        })}
                      </div>
                      <button onClick={handleShare} disabled={busy} className='w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 transition-all'>
                        Grant Paid Access to Selected Students
                      </button>
                    </div>
                  )}
                </div>
              )}

              {tab === 'settings' && (
                <div className='space-y-5'>
                  
                  <div className='rounded-2xl border border-slate-200 p-6 bg-white shadow-sm space-y-4'>
                    <div>
                      <p className='text-base font-bold text-slate-900'>💵 Edit Masterclass Fee / Price</p>
                      <p className='text-xs text-slate-500 mt-0.5'>Update the enrollment fee for this course (Set 0 for free).</p>
                    </div>
                    <div className='flex gap-3'>
                      <input
                        type='number'
                        defaultValue={openCourse.price}
                        id='editCoursePrice'
                        placeholder='Enter price in INR'
                        className={inputClass}
                      />
                      <button
                        onClick={async () => {
                          const newPrice = document.getElementById('editCoursePrice').value
                          try {
                            const { data } = await axios.post(backendUrl + '/api/tutor/set-course-price', { courseId: openCourse._id, price: newPrice }, headers)
                            if (data.success) {
                              toast.success(data.message)
                              getCourses()
                            } else {
                              toast.error(data.message)
                            }
                          } catch (err) {
                            toast.error(err.message)
                          }
                        }}
                        className='rounded-xl bg-indigo-600 px-6 py-3 text-xs font-semibold text-white whitespace-nowrap shadow-sm hover:bg-indigo-700 transition-all'
                      >
                        Update Price
                      </button>
                    </div>
                  </div>

                  
                  <div className='rounded-2xl border border-slate-200 p-6 bg-white shadow-sm'>
                    <p className='text-base font-bold text-slate-900'>{isActive(openCourse) ? 'Archive This Course' : 'Restore This Course'}</p>
                    <p className='text-xs text-slate-500 mt-1'>Archiving hides the course from public listings while preserving all student records and data.</p>
                    <button onClick={() => handleArchive(!isActive(openCourse))} className='mt-5 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-600 transition-all'>
                      {isActive(openCourse) ? 'Archive Course' : 'Restore Course'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TutorCourses