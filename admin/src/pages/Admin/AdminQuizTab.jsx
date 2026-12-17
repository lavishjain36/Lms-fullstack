import React, { useContext, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AdminContext } from '../../context/AdminContext'

const fmtDate = (v) =>
  v
    ? new Date(v).toLocaleString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata',
      })
    : '-'

const mmss = (s) => `${Math.floor((s || 0) / 60)}m ${(s || 0) % 60}s`

const printCertificate = (courseTitle, s) => {
  const date = new Date(s.earnedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  const w = window.open('', '_blank', 'width=1000,height=720')
  w.document.write(`
    <html><head><title>Certificate - ${s.name}</title>
    <style>
      body{margin:0;font-family:Georgia,serif;background:#fff}
      .box{margin:24px;padding:48px;border:10px double #1e3a8a;text-align:center;min-height:520px}
      h1{font-size:44px;color:#1e3a8a;margin:0;letter-spacing:2px}
      .sub{color:#64748b;margin-top:8px;font-size:16px}
      .name{font-size:38px;margin:32px 0 8px;color:#0f172a;border-bottom:2px solid #059669;display:inline-block;padding:0 32px 6px}
      .course{font-size:26px;color:#059669;font-weight:bold;margin:12px 0}
      .foot{display:flex;justify-content:space-between;margin-top:64px;font-size:14px;color:#475569}
    </style></head>
    <body><div class="box">
      <h1>CERTIFICATE OF COMPLETION</h1>
      <p class="sub">Karka Learning Platform</p>
      <p style="margin-top:36px;font-size:16px">This is to certify that</p>
      <div class="name">${s.name}</div>
      <p style="font-size:16px">has successfully completed the course and cleared all assessments</p>
      <div class="course">${courseTitle}</div>
      <div class="foot"><div>Date: ${date}</div><div>Certificate ID: ${s.certificateId}</div></div>
    </div>
    <script>window.print()</script></body></html>`)
  w.document.close()
}

const Stat = ({ label, value }) => (
  <div className='rounded-xl border border-slate-200 bg-slate-50 p-4 text-center'>
    <p className='text-[11px] uppercase tracking-wide text-slate-400'>{label}</p>
    <p className='mt-1 text-lg font-bold text-slate-900'>{value}</p>
  </div>
)

const Table = ({ head, children, empty, isEmpty, min = 560 }) => (
  <div className='overflow-x-auto rounded-xl border border-slate-200'>
    <table className='w-full text-sm' style={{ minWidth: min }}>
      <thead className='bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500'>
        <tr>{head.map((h) => <th key={h} className='px-4 py-3'>{h}</th>)}</tr>
      </thead>
      <tbody>
        {isEmpty ? (
          <tr><td colSpan={head.length} className='px-4 py-8 text-center text-slate-400'>{empty}</td></tr>
        ) : children}
      </tbody>
    </table>
  </div>
)

const AdminQuizTab = ({ courseId }) => {
  const { aToken, backendUrl } = useContext(AdminContext)
  const headers = useMemo(() => ({ headers: { atoken: aToken } }), [aToken])

  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const { data } = await axios.get(backendUrl + '/api/admin/course-quiz-report/' + courseId, headers)
        if (data.success) setReport(data)
        else toast.error(data.message)
      } catch (error) {
        toast.error(error.response?.data?.message || error.message)
      } finally {
        setLoading(false)
      }
    }
    if (aToken && courseId) load()
  }, [courseId, aToken, backendUrl, headers])

  if (loading) return <p className='py-10 text-center text-slate-400'>Loading quiz report...</p>
  if (!report) return <p className='py-10 text-center text-slate-400'>No data</p>

  const { summary, quizzes, students, certificates, attempts, courseTitle } = report

  return (
    <div className='space-y-6'>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-5'>
        <Stat label='Quizzes' value={`${summary.publishedQuizzes}/${summary.quizzes}`} />
        <Stat label='Students' value={summary.students} />
        <Stat label='Submissions' value={summary.attempts} />
        <Stat label='Certificates' value={summary.certificates} />
        <Stat label='Pass rate' value={
          summary.students ? `${Math.round((summary.certificates / summary.students) * 100)}%` : '0%'
        } />
      </div>

      
      <div>
        <p className='mb-2 text-sm font-bold text-slate-900'>🎓 Certificates earned ({certificates.length})</p>
        <Table
          head={['Student', 'Earned on', 'Certificate ID', '']}
          isEmpty={certificates.length === 0}
          empty='No student has earned a certificate yet'
          min={620}
        >
          {certificates.map((s) => (
            <tr key={s.userId} className='border-t border-slate-100'>
              <td className='px-4 py-3'>
                <p className='font-medium text-slate-800'>{s.name}</p>
                <p className='text-xs text-slate-400'>{s.email}</p>
              </td>
              <td className='px-4 py-3 text-slate-600'>{fmtDate(s.earnedAt)}</td>
              <td className='px-4 py-3 text-xs text-slate-500'>{s.certificateId}</td>
              <td className='px-4 py-3 text-right'>
                <button
                  onClick={() => printCertificate(courseTitle, s)}
                  className='rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100'
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </div>

      
      <div>
        <p className='mb-2 text-sm font-bold text-slate-900'>👩‍🎓 Student progress</p>
        <Table
          head={['Student', 'Attempts', 'Quizzes passed', 'Certificate']}
          isEmpty={students.length === 0}
          empty='No student has submitted a quiz yet'
        >
          {students.map((s) => (
            <tr key={s.userId} className='border-t border-slate-100'>
              <td className='px-4 py-3'>
                <p className='font-medium text-slate-800'>{s.name}</p>
                <p className='text-xs text-slate-400'>{s.email}</p>
              </td>
              <td className='px-4 py-3'>{s.attempts}</td>
              <td className='px-4 py-3'>{s.passedQuizzes} / {s.totalQuizzes}</td>
              <td className='px-4 py-3'>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  s.certificate ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}>
                  {s.certificate ? 'Earned' : 'Not yet'}
                </span>
              </td>
            </tr>
          ))}
        </Table>
      </div>

      
      <div>
        <p className='mb-2 text-sm font-bold text-slate-900'>📝 Quizzes</p>
        <Table
          head={['Quiz', 'Marks', 'Students', 'Passed', 'Avg %', 'Status']}
          isEmpty={quizzes.length === 0}
          empty='The tutor has not created any quiz'
          min={640}
        >
          {quizzes.map((q) => (
            <tr key={q._id} className='border-t border-slate-100'>
              <td className='px-4 py-3'>
                <p className='font-medium text-slate-800'>{q.title}</p>
                <p className='text-xs text-slate-400'>{q.questionCount} questions · pass {q.passPercentage}%</p>
              </td>
              <td className='px-4 py-3'>{q.totalMarks}</td>
              <td className='px-4 py-3'>{q.students} <span className='text-xs text-slate-400'>({q.attempts} attempts)</span></td>
              <td className='px-4 py-3'>{q.passedStudents}</td>
              <td className='px-4 py-3'>{q.avgPercentage}%</td>
              <td className='px-4 py-3 text-xs text-slate-500'>{q.status}</td>
            </tr>
          ))}
        </Table>
      </div>

      
      <div>
        <p className='mb-2 text-sm font-bold text-slate-900'>📥 All submissions</p>
        <Table
          head={['Student', 'Quiz', 'Attempt', 'Score', 'Result', 'Time', 'Submitted']}
          isEmpty={attempts.length === 0}
          empty='No submissions yet'
          min={820}
        >
          {attempts.map((a) => (
            <tr key={a._id} className='border-t border-slate-100'>
              <td className='px-4 py-3'>
                <p className='font-medium text-slate-800'>{a.student}</p>
                <p className='text-xs text-slate-400'>{a.email}</p>
              </td>
              <td className='px-4 py-3 text-slate-700'>{a.quiz}</td>
              <td className='px-4 py-3'>#{a.attemptNumber}</td>
              <td className='px-4 py-3 font-semibold'>{a.score}/{a.totalMarks} <span className='text-xs font-normal text-slate-400'>({a.percentage}%)</span></td>
              <td className='px-4 py-3'>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  a.passed ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'
                }`}>
                  {a.passed ? 'Passed' : 'Failed'}
                </span>
              </td>
              <td className='px-4 py-3 text-slate-600'>{mmss(a.timeTaken)}</td>
              <td className='px-4 py-3 text-slate-600'>{fmtDate(a.submittedAt)}</td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  )
}

export default AdminQuizTab