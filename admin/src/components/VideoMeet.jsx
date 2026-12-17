import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const JOIN_BEFORE = 15 * 60000

const formatClock = (ms) => {
  const diff = Math.max(ms, 0)
  const h = Math.floor(diff / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  const s = Math.floor((diff % 60000) / 1000)
  return `${h}h ${m}m ${s}s`
}


const loadScript = (src) =>
  new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`)
    if (existing) {
      if (window.JitsiMeetExternalAPI) return resolve()
      existing.addEventListener('load', resolve)
      existing.addEventListener('error', reject)
      return
    }
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.onload = resolve
    s.onerror = () => reject(new Error('Could not load the video library'))
    document.body.appendChild(s)
  })


const VideoMeet = ({ loadMeet, leavePath }) => {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const boxRef = useRef(null)
  const apiRef = useRef(null)
  const [status, setStatus] = useState('loading') 
  const [message, setMessage] = useState('')
  const [opensAt, setOpensAt] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let cancelled = false

    const start = async () => {
      try {
        setStatus('loading')
        const data = await loadMeet(sessionId)

     
        if (!data.success && data.startTime && data.tooEarly) {
          setOpensAt(data.startTime - JOIN_BEFORE)
          setStatus('waiting')
          return
        }
        if (!data.success) throw new Error(data.message || 'Could not start the call')

        await loadScript(`https://8x8.vc/${data.appId}/external_api.js`)
        if (cancelled) return

        apiRef.current = new window.JitsiMeetExternalAPI('8x8.vc', {
          roomName: `${data.appId}/${data.roomName}`,
          jwt: data.jwt,
          parentNode: boxRef.current,
          width: '100%',
          height: '100%',
          userInfo: { displayName: data.displayName },
          configOverwrite: { prejoinPageEnabled: true, disableDeepLinking: true },
        })
        apiRef.current.addListener('readyToClose', () => navigate(leavePath))
        setStatus('ready')
      } catch (e) {
        if (!cancelled) {
          setMessage(e.message)
          setStatus('error')
        }
      }
    }

    start()
    return () => {
      cancelled = true
      apiRef.current?.dispose()
      apiRef.current = null
    }
  }, [sessionId, retry])

  useEffect(() => {
    if (status !== 'waiting') return
    const t = setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (n >= opensAt) setRetry((r) => r + 1)
    }, 1000)
    return () => clearInterval(t)
  }, [status, opensAt])

  return (
    <div className='w-full'>
      <div className='flex items-center justify-between mb-3'>
        <h1 className='text-xl font-semibold text-slate-800'>Online session</h1>
        <button onClick={() => navigate(leavePath)} className='text-sm text-slate-500 hover:text-slate-800'>
          ← Back
        </button>
      </div>

      {status === 'loading' && <p className='text-slate-500'>Preparing your video room...</p>}

      {status === 'waiting' && (
        <div className='rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-12 text-center'>
          <p className='text-[11px] font-semibold tracking-widest text-blue-600'>CLASS ROOM LOCKED</p>
          <p className='mt-2 text-sm text-slate-600'>
            The room opens 15 minutes before the session starts.
          </p>
          <p className='mt-4 text-3xl font-bold tabular-nums text-blue-700'>
            {formatClock(opensAt - now)}
          </p>
          <p className='mt-1 text-xs text-slate-500'>You will be connected automatically when it opens.</p>
        </div>
      )}

      {status === 'error' && (
        <p className='text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3'>{message}</p>
      )}

      <div
        ref={boxRef}
        className={`w-full rounded-xl overflow-hidden bg-slate-900 ${status === 'ready' ? 'h-[calc(100vh-170px)] min-h-[420px]' : 'h-0'}`}
      />
    </div>
  )
}

export default VideoMeet