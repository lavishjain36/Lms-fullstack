import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AdminContext } from '../../context/AdminContext'
import AdminQuizTab from './AdminQuizTab'

const money = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`

const formatDate = (v) =>
  v
    ? new Date(v).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      })
    : '-'

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0)

const COURSE_STATUS = {
  active: { label: 'Active', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  archived: { label: 'Archived by tutor', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  disabled: { label: 'Disabled by admin', cls: 'bg-red-50 text-red-700 border-red-200' },
}

const PAY_STATUS = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
}

const Badge = ({ cls, children }) => (
  <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>
    {children}
  </span>
)

const Kpi = ({ icon, label, value }) => (
  <div className='flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
    <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-2xl'>{icon}</div>
    <div>
      <p className='text-2xl font-bold leading-none text-slate-900'>{value}</p>
      <p className='mt-1 text-xs font-medium uppercase tracking-wide text-slate-500'>{label}</p>
    </div>
  </div>
)

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'
const EditModal = ({ course, onClose, onSave, saving }) => {
  const [form, setForm] = useState({
    title: course.title || '',
    tagline: course.tagline || '',
    badge: course.badge || '',
    subject: course.subject || '',
    price: course.price ?? 0,
    startDate: course.startDate || '',
    endDate: course.endDate || '',
    bgImage: course.bgImage || '',
    description: course.description || '',
  })

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <div className='fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4'>
      <div className='max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl'>
        <div className='flex items-center justify-between'>
          <h2 className='text-lg font-bold text-slate-900'>Edit course</h2>
          <button onClick={onClose} className='text-slate-400 hover:text-slate-700'>✕</button>
        </div>

        <div className='mt-4 space-y-3'>
          <div>
            <label className='text-xs font-medium text-slate-600'>Title</label>
            <input name='title' value={form.title} onChange={change} className={inputClass} />
          </div>
          <div>
            <label className='text-xs font-medium text-slate-600'>Tagline</label>
            <input name='tagline' value={form.tagline} onChange={change} className={inputClass} />
          </div>
          <div className='grid grid-cols-2 gap-3'>
            <div>
              <label className='text-xs font-medium text-slate-600'>Subject</label>
              <input name='subject' value={form.subject} onChange={change} className={inputClass} />
            </div>
            <div>
              <label className='text-xs font-medium text-slate-600'>Badge</label>
              <input name='badge' value={form.badge} onChange={change} className={inputClass} />
            </div>
          </div>
          <div>
            <label className='text-xs font-medium text-slate-600'>Price (₹), 0 means free</label>
            <input name='price' type='number' min='0' value={form.price} onChange={change} className={inputClass} />
          </div>
          <div className='grid grid-cols-2 gap-3'>
            <div>
              <label className='text-xs font-medium text-slate-600'>Start date</label>
              <input name='startDate' type='date' value={form.startDate} onChange={change} className={inputClass} />
            </div>
            <div>
              <label className='text-xs font-medium text-slate-600'>End date</label>
              <input name='endDate' type='date' value={form.endDate} onChange={change} className={inputClass} />
            </div>
          </div>
          <div>
            <label className='text-xs font-medium text-slate-600'>Banner image URL</label>
            <input name='bgImage' value={form.bgImage} onChange={change} className={inputClass} />
          </div>
          <div>
            <label className='text-xs font-medium text-slate-600'>Description</label>
            <textarea name='description' rows={4} value={form.description} onChange={change} className={inputClass} />
          </div>
        </div>

        <div className='mt-5 flex justify-end gap-3'>
          <button onClick={onClose} className='rounded-lg border border-slate-300 px-4 py-2 text-sm'>Cancel</button>
          <button
            onClick={() => onSave(form)}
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

const AdminCourses = () => {
  const { aToken, backendUrl } = useContext(AdminContext)
  const headers = useMemo(() => ({ headers: { atoken: aToken } }), [aToken])

  const [view, setView] = useState('courses') 
  const [courses, setCourses] = useState([])
  const [totals, setTotals] = useState({ courses: 0, active: 0, enrollments: 0, revenue: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [payments, setPayments] = useState([])
  const [paySummary, setPaySummary] = useState(null)
  const [payFilter, setPayFilter] = useState('all')

  const [detail, setDetail] = useState(null)
  const [detailTab, setDetailTab] = useState('overview')
  const [detailLoading, setDetailLoading] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadCourses = useCallback(async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/admin/courses-overview', headers)
      if (data.success) {
        setCourses(data.courses)
        setTotals(data.totals)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }, [backendUrl, headers])

  const loadPayments = useCallback(async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/admin/course-payments-list', {
        ...headers,
        params: payFilter === 'all' ? {} : { status: payFilter },
      })
      if (data.success) {
        setPayments(data.payments)
        setPaySummary(data.summary)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }, [backendUrl, headers, payFilter])

  useEffect(() => {
    if (aToken) loadCourses()
  }, [aToken, loadCourses])

  useEffect(() => {
    if (aToken && view === 'payments') loadPayments()
  }, [aToken, view, loadPayments])

  const openDetail = async (courseId) => {
    setDetailTab('overview')
    setDetailLoading(true)
    setDetail({ loading: true })
    try {
      const { data } = await axios.get(backendUrl + '/api/admin/course-full/' + courseId, headers)
      if (data.success) setDetail(data)
      else {
        toast.error(data.message)
        setDetail(null)
      }
    } catch (error) {
      toast.error(error.message)
      setDetail(null)
    } finally {
      setDetailLoading(false)
    }
  }

  const refreshDetail = async () => {
    if (detail?.course?._id) {
      const { data } = await axios.get(backendUrl + '/api/admin/course-full/' + detail.course._id, headers)
      if (data.success) setDetail(data)
    }
  }

  const setDisabled = async (course, disabled) => {
    const question = disabled
      ? `Disable "${course.title}"? It will be hidden from students and the tutor cannot restore it.`
      : `Enable "${course.title}" again?`
    if (!window.confirm(question)) return

    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/course-disable',
        { courseId: course._id, disabled },
        headers
      )
      if (data.success) {
        toast.success(data.message)
        loadCourses()
        refreshDetail()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const saveCourse = async (form) => {
    if (!form.title.trim()) return toast.error('Course title is required')
    if (form.price === '' || Number(form.price) < 0) return toast.error('Enter a valid price')

    setSaving(true)
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/course-edit',
        { courseId: editing._id, ...form },
        headers
      )
      if (data.success) {
        toast.success(data.message)
        setEditing(null)
        loadCourses()
        refreshDetail()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const removeReview = async (moduleId, sessionId, reviewId) => {
    if (!window.confirm('Remove this review? This cannot be undone.')) return
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/course-review-remove',
        { courseId: detail.course._id, moduleId, sessionId, reviewId },
        headers
      )
      if (data.success) {
        toast.success(data.message)
        refreshDetail()
        loadCourses()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const visibleCourses = courses.filter((c) => {
    const text = search.trim().toLowerCase()
    const matchesText =
      !text ||
      c.title?.toLowerCase().includes(text) ||
      c.subject?.toLowerCase().includes(text) ||
      c.tutor?.name?.toLowerCase().includes(text)
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter
    return matchesText && matchesStatus
  })

  const d = detail && !detail.loading ? detail : null

  return (
    <div className='m-5 w-full max-w-7xl'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-bold text-slate-900'>Courses Management</h1>
          <p className='mt-0.5 text-sm text-slate-500'>
            Manage every course, tutor content, students, quizzes and course payments from one place.
          </p>
        </div>
        <div className='flex gap-1 rounded-xl bg-slate-200/70 p-1 text-sm font-semibold'>
          {[
            ['courses', 'Courses'],
            ['payments', 'Payments'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`rounded-lg px-5 py-2 transition ${view === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      
      {view === 'courses' && (
        <>
          <div className='mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <Kpi icon='📚' label='Total courses' value={totals.courses} />
            <Kpi icon='✅' label='Active courses' value={totals.active} />
            <Kpi icon='🎓' label='Enrollments' value={totals.enrollments} />
            <Kpi icon='💰' label='Revenue (paid)' value={money(totals.revenue)} />
          </div>

          <div className='mt-5 flex flex-wrap items-center gap-3'>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search by course, subject or tutor...'
              className={`${inputClass} max-w-sm`}
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className='rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none'
            >
              <option value='all'>All status</option>
              <option value='active'>Active</option>
              <option value='archived'>Archived by tutor</option>
              <option value='disabled'>Disabled by admin</option>
            </select>
            <span className='text-xs text-slate-400'>{visibleCourses.length} shown</span>
          </div>

          <div className='mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm'>
            <table className='w-full min-w-[980px] text-sm'>
              <thead className='bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500'>
                <tr>
                  <th className='px-4 py-3'>Course</th>
                  <th className='px-4 py-3'>Tutor</th>
                  <th className='px-4 py-3'>Price</th>
                  <th className='px-4 py-3'>Students</th>
                  <th className='px-4 py-3'>Revenue</th>
                  <th className='px-4 py-3'>Recordings</th>
                  <th className='px-4 py-3'>Rating</th>
                  <th className='px-4 py-3'>Status</th>
                  <th className='px-4 py-3 text-right'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={9} className='px-4 py-12 text-center text-slate-400'>Loading courses...</td>
                  </tr>
                )}
                {!loading && visibleCourses.length === 0 && (
                  <tr>
                    <td colSpan={9} className='px-4 py-12 text-center text-slate-400'>No courses found</td>
                  </tr>
                )}
                {visibleCourses.map((c) => {
                  const st = COURSE_STATUS[c.status]
                  return (
                    <tr key={c._id} className='border-t border-slate-100 hover:bg-slate-50/60'>
                      <td className='px-4 py-3'>
                        <div className='flex items-center gap-3'>
                          <div
                            className='h-11 w-16 shrink-0 rounded-lg bg-gradient-to-br from-indigo-500 to-teal-400 bg-cover bg-center'
                            style={c.bgImage ? { backgroundImage: `url(${c.bgImage})` } : {}}
                          />
                          <div>
                            <p className='font-semibold text-slate-900'>{c.title}</p>
                            <p className='text-xs text-slate-500'>
                              {c.subject || 'General'} · {c.modules} modules · {c.sessions} sessions
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className='px-4 py-3 text-slate-700'>{c.tutor?.name || '-'}</td>
                      <td className='px-4 py-3 font-medium text-slate-800'>{c.price > 0 ? money(c.price) : 'Free'}</td>
                      <td className='px-4 py-3'>
                        <p className='font-medium text-slate-800'>{c.enrolled}</p>
                        <p className='text-[11px] text-slate-400'>{c.paidStudents} paid</p>
                      </td>
                      <td className='px-4 py-3 font-semibold text-emerald-700'>{money(c.revenue)}</td>
                      <td className='px-4 py-3'>
                        <p className='text-xs text-slate-600'>{c.withRecording}/{c.sessions} sessions</p>
                        <div className='mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-slate-200'>
                          <div
                            className='h-full rounded-full bg-indigo-500'
                            style={{ width: `${pct(c.withRecording, c.sessions)}%` }}
                          />
                        </div>
                      </td>
                      <td className='px-4 py-3 text-slate-700'>
                        {c.ratingCount ? (
                          <span>
                            <span className='text-amber-500'>★</span> {c.rating}{' '}
                            <span className='text-xs text-slate-400'>({c.ratingCount})</span>
                          </span>
                        ) : (
                          <span className='text-slate-400'>No reviews</span>
                        )}
                      </td>
                      <td className='px-4 py-3'><Badge cls={st.cls}>{st.label}</Badge></td>
                      <td className='px-4 py-3'>
                        <div className='flex justify-end gap-2'>
                          <button
                            onClick={() => openDetail(c._id)}
                            className='rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100'
                          >
                            View
                          </button>
                          <button
                            onClick={() => setDisabled(c, c.status !== 'disabled')}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              c.status === 'disabled'
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                            }`}
                          >
                            {c.status === 'disabled' ? 'Enable' : 'Disable'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      
      {view === 'payments' && (
        <>
          <div className='mt-5 grid gap-4 sm:grid-cols-3'>
            <Kpi icon='✅' label={`Paid (${paySummary?.paid.count || 0})`} value={money(paySummary?.paid.total)} />
            <Kpi icon='⏳' label={`Pending (${paySummary?.pending.count || 0})`} value={money(paySummary?.pending.total)} />
            <Kpi icon='⚠️' label={`Failed (${paySummary?.failed.count || 0})`} value={money(paySummary?.failed.total)} />
          </div>

          <div className='mt-5 flex items-center gap-3'>
            <select
              value={payFilter}
              onChange={(e) => setPayFilter(e.target.value)}
              className='rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none'
            >
              <option value='all'>All payments</option>
              <option value='paid'>Paid</option>
              <option value='pending'>Pending</option>
              <option value='failed'>Failed</option>
            </select>
            <span className='text-xs text-slate-400'>Latest 500 payments</span>
          </div>

          <div className='mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm'>
            <table className='w-full min-w-[900px] text-sm'>
              <thead className='bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500'>
                <tr>
                  <th className='px-4 py-3'>Date</th>
                  <th className='px-4 py-3'>Student</th>
                  <th className='px-4 py-3'>Course</th>
                  <th className='px-4 py-3'>Amount</th>
                  <th className='px-4 py-3'>Status</th>
                  <th className='px-4 py-3'>Payment ID</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={6} className='px-4 py-12 text-center text-slate-400'>No payments found</td>
                  </tr>
                )}
                {payments.map((p) => (
                  <tr key={p._id} className='border-t border-slate-100'>
                    <td className='px-4 py-3 text-slate-600'>{formatDate(p.createdAt)}</td>
                    <td className='px-4 py-3'>
                      <p className='font-medium text-slate-800'>{p.student?.name || 'Deleted student'}</p>
                      <p className='text-xs text-slate-400'>{p.student?.email}</p>
                    </td>
                    <td className='px-4 py-3 text-slate-700'>{p.course}</td>
                    <td className='px-4 py-3 font-semibold text-slate-800'>{money(p.amount)}</td>
                    <td className='px-4 py-3'>
                      <Badge cls={PAY_STATUS[p.status]}>{p.status}</Badge>
                    </td>
                    <td className='px-4 py-3 text-xs text-slate-500'>{p.paymentId || p.orderId || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      
      {detail && (
        <div className='fixed inset-0 z-50 flex justify-end'>
          <div className='absolute inset-0 bg-slate-900/50 backdrop-blur-sm' onClick={() => setDetail(null)} />
          <div className='relative flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl'>
            {detailLoading || !d ? (
              <div className='flex flex-1 items-center justify-center text-slate-400'>Loading course...</div>
            ) : (
              <>
                <div className='border-b border-slate-200 bg-slate-50/70 px-7 py-5'>
                  <div className='flex items-start justify-between gap-4'>
                    <div>
                      <div className='flex flex-wrap items-center gap-2'>
                        <Badge cls='bg-indigo-50 text-indigo-700 border-indigo-200'>{d.course.subject || 'General'}</Badge>
                        <Badge cls={COURSE_STATUS[d.course.status].cls}>{COURSE_STATUS[d.course.status].label}</Badge>
                      </div>
                      <h2 className='mt-2 text-xl font-bold text-slate-900'>{d.course.title}</h2>
                      <p className='text-xs text-slate-500'>
                        Tutor: {d.course.tutor?.name || '-'} {d.course.tutor?.email ? `(${d.course.tutor.email})` : ''}
                      </p>
                    </div>
                    <button
                      onClick={() => setDetail(null)}
                      className='h-9 w-9 rounded-full border border-slate-200 bg-white font-bold text-slate-500 hover:bg-slate-100'
                    >
                      ✕
                    </button>
                  </div>
                  <div className='mt-4 flex gap-2'>
                    <button
                      onClick={() => setEditing(d.course)}
                      className='rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700'
                    >
                      Edit details and price
                    </button>
                    <button
                      onClick={() => setDisabled(d.course, d.course.status !== 'disabled')}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                        d.course.status === 'disabled'
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      {d.course.status === 'disabled' ? 'Enable course' : 'Disable course'}
                    </button>
                  </div>
                </div>

                <div className='flex gap-6 overflow-x-auto border-b border-slate-200 px-7'>
                  {[
                    ['overview', 'Overview'],
                    ['curriculum', `Curriculum (${d.stats.sessions})`],
                    ['students', `Students (${d.stats.enrolled})`],
                    ['payments', `Payments (${d.payments.length})`],
                    ['quizzes', 'Quizzes & Certificates'],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setDetailTab(id)}
                      className={`-mb-px whitespace-nowrap border-b-2 py-3.5 text-sm font-semibold ${
                        detailTab === id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className='flex-1 space-y-5 overflow-y-auto px-7 py-6'>
                  {detailTab === 'quizzes' && <AdminQuizTab courseId={d.course._id} />}

                  
                  {detailTab === 'overview' && (
                    <>
                      <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
                        {[
                          ['Price', d.course.price > 0 ? money(d.course.price) : 'Free'],
                          ['Enrolled', d.stats.enrolled],
                          ['Paid students', d.stats.paidStudents],
                          ['Revenue', money(d.stats.revenue)],
                          ['Modules', d.stats.modules],
                          ['Sessions', d.stats.sessions],
                          ['Recordings', `${d.stats.withRecording}/${d.stats.sessions}`],
                          ['Notes', `${d.stats.withNotes}/${d.stats.sessions}`],
                        ].map(([label, value]) => (
                          <div key={label} className='rounded-xl border border-slate-200 bg-slate-50 p-4 text-center'>
                            <p className='text-[11px] uppercase tracking-wide text-slate-400'>{label}</p>
                            <p className='mt-1 text-lg font-bold text-slate-900'>{value}</p>
                          </div>
                        ))}
                      </div>

                      <div className='grid gap-4 sm:grid-cols-2'>
                        <div className='rounded-xl border border-slate-200 p-4 text-sm'>
                          <p className='text-xs font-bold uppercase tracking-wide text-slate-400'>Quality</p>
                          <p className='mt-2 text-slate-700'>
                            Average rating:{' '}
                            {d.stats.ratingCount ? (
                              <b>★ {d.stats.rating} ({d.stats.ratingCount} reviews)</b>
                            ) : (
                              <span className='text-slate-400'>no reviews yet</span>
                            )}
                          </p>
                          <p className='mt-1 text-slate-700'>
                            Student doubts: <b>{d.stats.doubtsTotal}</b>{' '}
                            <span className='text-xs text-slate-400'>({d.stats.doubtsOpen} waiting for reply)</span>
                          </p>
                        </div>
                        <div className='rounded-xl border border-slate-200 p-4 text-sm'>
                          <p className='text-xs font-bold uppercase tracking-wide text-slate-400'>Course info</p>
                          <p className='mt-2 text-slate-700'>Visibility: <b>{d.course.visibility}</b></p>
                          <p className='mt-1 text-slate-700'>
                            Schedule: {d.course.startDate || 'Not set'} to {d.course.endDate || 'Not set'}
                          </p>
                          <p className='mt-1 text-slate-700'>Created: {formatDate(d.course.createdAt)}</p>
                        </div>
                      </div>

                      {d.course.description && (
                        <div className='rounded-xl border border-slate-200 p-4 text-sm text-slate-600'>
                          <p className='text-xs font-bold uppercase tracking-wide text-slate-400'>Description</p>
                          <p className='mt-2 leading-relaxed'>{d.course.description}</p>
                        </div>
                      )}
                    </>
                  )}

                  
                  {detailTab === 'curriculum' && (
                    <>
                      {d.course.modules.length === 0 && (
                        <p className='py-10 text-center text-sm text-slate-400'>The tutor has not added any module yet.</p>
                      )}
                      {d.course.modules.map((m, mIdx) => (
                        <div key={m._id} className='rounded-2xl border border-slate-200 p-4'>
                          <p className='text-sm font-bold text-slate-900'>
                            <span className='mr-2 rounded bg-indigo-600 px-2 py-0.5 text-[10px] text-white'>Module {mIdx + 1}</span>
                            {m.title}
                          </p>

                          <div className='mt-3 space-y-3'>
                            {(m.sessions || []).map((s, sIdx) => (
                              <div key={s._id} className='rounded-xl border border-slate-200 bg-slate-50 p-3'>
                                <div className='flex flex-wrap items-start justify-between gap-2'>
                                  <div>
                                    <p className='text-sm font-semibold text-slate-900'>Class {sIdx + 1}: {s.title}</p>
                                    <p className='text-xs text-slate-500'>
                                      {s.date ? `📅 ${s.date}${s.time ? ' at ' + s.time : ''}` : 'Not scheduled'}
                                    </p>
                                  </div>
                                  <div className='flex gap-2 text-[11px] font-semibold'>
                                    {s.recordingUrl ? (
                                      <a href={s.recordingUrl} target='_blank' rel='noreferrer' className='rounded-md bg-purple-100 px-2 py-1 text-purple-700 hover:bg-purple-200'>
                                        🎥 Open recording
                                      </a>
                                    ) : (
                                      <span className='rounded-md bg-slate-200 px-2 py-1 text-slate-500'>No recording</span>
                                    )}
                                    {s.notesUrl ? (
                                      <a href={s.notesUrl} target='_blank' rel='noreferrer' className='rounded-md bg-indigo-100 px-2 py-1 text-indigo-700 hover:bg-indigo-200'>
                                        📄 Open notes
                                      </a>
                                    ) : (
                                      <span className='rounded-md bg-slate-200 px-2 py-1 text-slate-500'>No notes</span>
                                    )}
                                  </div>
                                </div>

                                {(s.reviews || []).length > 0 ? (
                                  <div className='mt-3 space-y-2 rounded-lg bg-amber-50/70 p-2.5'>
                                    <p className='text-[11px] font-bold text-amber-900'>⭐ Student feedback ({s.reviews.length})</p>
                                    {s.reviews.map((r) => (
                                      <div key={r._id} className='flex items-start justify-between gap-3 rounded border border-amber-200 bg-white p-2 text-xs'>
                                        <div>
                                          <p>
                                            <b className='text-slate-800'>{r.userName || 'Student'}</b>{' '}
                                            <span className='text-amber-500'>{'★'.repeat(r.rating)}</span>
                                          </p>
                                          {r.comment && <p className='mt-0.5 text-slate-600'>{r.comment}</p>}
                                        </div>
                                        <button
                                          onClick={() => removeReview(m._id, s._id, r._id)}
                                          className='shrink-0 text-[11px] font-semibold text-red-500 hover:underline'
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className='mt-2 text-[11px] italic text-slate-400'>No feedback for this class yet.</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  
                  {detailTab === 'students' && (
                    <div className='overflow-x-auto rounded-xl border border-slate-200'>
                      <table className='w-full min-w-[520px] text-sm'>
                        <thead className='bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500'>
                          <tr>
                            <th className='px-4 py-3'>Student</th>
                            <th className='px-4 py-3'>Access</th>
                            <th className='px-4 py-3'>Paid on</th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.students.length === 0 && (
                            <tr>
                              <td colSpan={3} className='px-4 py-10 text-center text-slate-400'>No students enrolled yet</td>
                            </tr>
                          )}
                          {d.students.map((s) => (
                            <tr key={s._id} className='border-t border-slate-100'>
                              <td className='px-4 py-3'>
                                <p className='font-medium text-slate-800'>{s.name}</p>
                                <p className='text-xs text-slate-400'>{s.email}</p>
                              </td>
                              <td className='px-4 py-3'>
                                {s.source === 'paid' ? (
                                  <Badge cls='bg-emerald-50 text-emerald-700 border-emerald-200'>Paid {money(s.amount)}</Badge>
                                ) : (
                                  <Badge cls='bg-sky-50 text-sky-700 border-sky-200'>Granted by tutor</Badge>
                                )}
                              </td>
                              <td className='px-4 py-3 text-slate-600'>{s.paidAt ? formatDate(s.paidAt) : '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  
                  {detailTab === 'payments' && (
                    <div className='overflow-x-auto rounded-xl border border-slate-200'>
                      <table className='w-full min-w-[560px] text-sm'>
                        <thead className='bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500'>
                          <tr>
                            <th className='px-4 py-3'>Date</th>
                            <th className='px-4 py-3'>Student</th>
                            <th className='px-4 py-3'>Amount</th>
                            <th className='px-4 py-3'>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.payments.length === 0 && (
                            <tr>
                              <td colSpan={4} className='px-4 py-10 text-center text-slate-400'>No payment attempts yet</td>
                            </tr>
                          )}
                          {d.payments.map((p) => (
                            <tr key={p._id} className='border-t border-slate-100'>
                              <td className='px-4 py-3 text-slate-600'>{formatDate(p.createdAt)}</td>
                              <td className='px-4 py-3'>
                                <p className='font-medium text-slate-800'>{p.student?.name || 'Deleted student'}</p>
                                <p className='text-xs text-slate-400'>{p.paymentId || p.orderId}</p>
                              </td>
                              <td className='px-4 py-3 font-semibold text-slate-800'>{money(p.amount)}</td>
                              <td className='px-4 py-3'><Badge cls={PAY_STATUS[p.status]}>{p.status}</Badge></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {editing && (
        <EditModal course={editing} onClose={() => setEditing(null)} onSave={saveCourse} saving={saving} />
      )}
    </div>
  )
}

export default AdminCourses