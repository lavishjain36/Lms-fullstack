import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { TutorContext } from '../../context/TutorContext'

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none focus:border-indigo-600 focus:bg-white focus:ring-4 focus:ring-indigo-100'

const blankQuestion = () => ({ text: '', options: ['', '', '', ''], correct: 0, marks: 1, explanation: '' })
const blankForm = () => ({ title: '', duration: 10, passPercentage: 40, maxAttempts: 1, questions: [blankQuestion()] })

const TutorQuizManager = ({ courseId }) => {
  const { tToken, backendUrl } = useContext(TutorContext)
  const headers = { headers: { tToken } }

  const [quizzes, setQuizzes] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(blankForm())
  const [saving, setSaving] = useState(false)

  const load = async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/tutor/course-quizzes/' + courseId, headers)
      if (data.success) setQuizzes(data.quizzes)
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    if (tToken && courseId) load()
  }, [courseId, tToken])

  const setQ = (i, patch) =>
    setForm({ ...form, questions: form.questions.map((q, idx) => (idx === i ? { ...q, ...patch } : q)) })

  const setOption = (i, o, value) => {
    const options = [...form.questions[i].options]
    options[o] = value
    setQ(i, { options })
  }

  const save = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      const payload = {
        courseId,
        title: form.title,
        duration: form.duration,
        passPercentage: form.passPercentage,
        maxAttempts: form.maxAttempts,
        questions: form.questions.map((q) => ({
          text: q.text,
          options: q.options,
          correctOptions: [q.correct],
          marks: q.marks,
          explanation: q.explanation,
        })),
      }
      const { data } = await axios.post(backendUrl + '/api/tutor/create-quiz', payload, headers)
      if (data.success) {
        toast.success(data.message)
        setForm(blankForm())
        setShowForm(false)
        load()
      } else toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const changeStatus = async (quizId, status) => {
    const { data } = await axios.post(backendUrl + '/api/tutor/quiz-status', { quizId, status }, headers)
    data.success ? toast.success(data.message) : toast.error(data.message)
    load()
  }

  const remove = async (quizId) => {
    if (!window.confirm('Delete this quiz and all student attempts?')) return
    const { data } = await axios.post(backendUrl + '/api/tutor/quiz-delete', { quizId }, headers)
    data.success ? toast.success(data.message) : toast.error(data.message)
    load()
  }

  return (
    <div className='space-y-5'>
      <div className='flex items-center justify-between'>
        <p className='text-base font-bold text-slate-900'>📝 Chapter Assessment & Quizzes</p>
        <button
          onClick={() => setShowForm((v) => !v)}
          className='rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700'
        >
          {showForm ? 'Cancel' : '+ New Quiz'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={save} className='space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5'>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder='Quiz title e.g. Module 1 Test'
            className={inputClass}
            required
          />
          <div className='grid grid-cols-3 gap-3 text-xs font-semibold text-slate-600'>
            <label>Duration (min)
              <input type='number' min='1' value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className={inputClass} />
            </label>
            <label>Pass %
              <input type='number' min='1' max='100' value={form.passPercentage} onChange={(e) => setForm({ ...form, passPercentage: e.target.value })} className={inputClass} />
            </label>
            <label>Max attempts (0 = unlimited)
              <input type='number' min='0' value={form.maxAttempts} onChange={(e) => setForm({ ...form, maxAttempts: e.target.value })} className={inputClass} />
            </label>
          </div>

          {form.questions.map((q, i) => (
            <div key={i} className='space-y-2 rounded-xl border border-slate-200 bg-white p-4'>
              <div className='flex items-center justify-between'>
                <p className='text-xs font-bold uppercase text-slate-500'>Question {i + 1}</p>
                {form.questions.length > 1 && (
                  <button type='button' onClick={() => setForm({ ...form, questions: form.questions.filter((_, x) => x !== i) })} className='text-xs font-semibold text-red-500'>
                    Remove
                  </button>
                )}
              </div>
              <input value={q.text} onChange={(e) => setQ(i, { text: e.target.value })} placeholder='Question text' className={inputClass} required />
              {q.options.map((opt, o) => (
                <div key={o} className='flex items-center gap-2'>
                  <input type='radio' name={`correct-${i}`} checked={q.correct === o} onChange={() => setQ(i, { correct: o })} className='h-4 w-4 accent-emerald-600' />
                  <input value={opt} onChange={(e) => setOption(i, o, e.target.value)} placeholder={`Option ${o + 1}${q.correct === o ? ' (correct answer)' : ''}`} className={inputClass} required />
                </div>
              ))}
              <input value={q.explanation} onChange={(e) => setQ(i, { explanation: e.target.value })} placeholder='Explanation shown after submit (optional)' className={inputClass} />
            </div>
          ))}

          <div className='flex justify-between'>
            <button type='button' onClick={() => setForm({ ...form, questions: [...form.questions, blankQuestion()] })} className='text-xs font-bold text-indigo-600'>
              + Add question
            </button>
            <button type='submit' disabled={saving} className='rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50'>
              {saving ? 'Publishing...' : 'Publish Quiz'}
            </button>
          </div>
        </form>
      )}

      {quizzes.length === 0 ? (
        <p className='rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-400'>No quizzes yet</p>
      ) : (
        quizzes.map((q) => (
          <div key={q._id} className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4'>
            <div>
              <p className='text-sm font-bold text-slate-900'>{q.title}</p>
              <p className='text-xs text-slate-500'>
                {q.questionCount} questions · {q.totalMarks} marks · {q.duration} min · pass {q.passPercentage}% · {q.attempts} attempts
              </p>
            </div>
            <div className='flex items-center gap-2'>
              <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${q.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {q.status}
              </span>
              <button onClick={() => changeStatus(q._id, q.status === 'published' ? 'closed' : 'published')} className='rounded-lg border px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50'>
                {q.status === 'published' ? 'Close' : 'Publish'}
              </button>
              <button onClick={() => remove(q._id)} className='rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50'>
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default TutorQuizManager