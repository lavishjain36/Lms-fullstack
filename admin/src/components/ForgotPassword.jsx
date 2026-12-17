import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const STEPS = ['Email', 'Verify', 'New password']

const ForgotPassword = ({ apiBase, onBack }) => {
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState('')
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [resetToken, setResetToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const inputs = useRef([])

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const call = async (path, body) => {
    setLoading(true)
    try {
      const { data } = await axios.post(apiBase + path, body)
      return data
    } catch (e) {
      return { success: false, message: e.response?.data?.message || e.message }
    } finally {
      setLoading(false)
    }
  }

  const sendCode = async (e) => {
    e?.preventDefault()
    if (!email.trim()) return toast.error('Enter your email')
    const data = await call('/forgot-password', { email: email.trim() })
    if (data.success) {
      toast.success(data.message)
      setStep(1)
      setCooldown(60)
      setDigits(['', '', '', '', '', ''])
      setTimeout(() => inputs.current[0]?.focus(), 50)
    } else {
      toast.error(data.message)
    }
  }

  const handleDigit = (i, v) => {
    const d = v.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[i] = d
    setDigits(next)
    if (d && i < 5) inputs.current[i + 1]?.focus()
  }

  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus()
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    e.preventDefault()
    const next = ['', '', '', '', '', '']
    text.split('').forEach((c, i) => (next[i] = c))
    setDigits(next)
    inputs.current[Math.min(text.length, 5)]?.focus()
  }

  const verifyCode = async (e) => {
    e.preventDefault()
    const otp = digits.join('')
    if (otp.length !== 6) return toast.error('Enter the 6-digit code')
    const data = await call('/verify-otp', { email: email.trim(), otp })
    if (data.success) {
      setResetToken(data.resetToken)
      setStep(2)
    } else {
      toast.error(data.message)
      setDigits(['', '', '', '', '', ''])
      inputs.current[0]?.focus()
    }
  }

 
  const rules = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', ok: /[a-z]/.test(password) },
    { label: 'A number', ok: /\d/.test(password) },
  ]

  const resetPassword = async (e) => {
    e.preventDefault()
    if (!rules.every((r) => r.ok)) return toast.error('Password does not meet the requirements')
    if (password !== confirm) return toast.error('Passwords do not match')
    const data = await call('/reset-password', { resetToken, newPassword: password })
    if (data.success) {
      toast.success(data.message)
      onBack()
    } else {
      toast.error(data.message)
      if (/expired|Start again/i.test(data.message)) setStep(0)
    }
  }

  const inputCls =
    'w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20'
  const btnCls =
    'w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg transition-all'

  return (
    <div>
      
      <div className='flex items-center gap-2 mb-6'>
        {STEPS.map((s, i) => (
          <div key={s} className='flex-1'>
            <div className={`h-1.5 rounded-full ${i <= step ? 'bg-teal-600' : 'bg-slate-200'}`} />
            <p className={`mt-1 text-[11px] ${i <= step ? 'text-teal-700 font-medium' : 'text-slate-400'}`}>{s}</p>
          </div>
        ))}
      </div>

      {step === 0 && (
        <form onSubmit={sendCode} className='flex flex-col gap-4'>
          <div>
            <h2 className='text-xl font-semibold text-slate-800'>Forgot password?</h2>
            <p className='text-sm text-slate-500 mt-1'>Enter your registered email and we will send you a 6-digit code.</p>
          </div>
          <div>
            <label className='text-sm text-slate-600'>Email address</label>
            <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputCls} mt-1`} placeholder='you@example.com' required />
          </div>
          <button disabled={loading} className={btnCls}>{loading ? 'Sending...' : 'Send code'}</button>
        </form>
      )}

      {step === 1 && (
        <form onSubmit={verifyCode} className='flex flex-col gap-4'>
          <div>
            <h2 className='text-xl font-semibold text-slate-800'>Enter verification code</h2>
            <p className='text-sm text-slate-500 mt-1'>We sent a 6-digit code to <span className='font-medium text-slate-700'>{email}</span>. It is valid for 10 minutes.</p>
          </div>

          <div className='flex justify-between gap-2' onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => (inputs.current[i] = el)}
                value={d}
                onChange={(e) => handleDigit(i, e.target.value)}
                onKeyDown={(e) => handleKey(i, e)}
                inputMode='numeric'
                maxLength={1}
                className='w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-semibold border border-slate-300 rounded-lg outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20'
              />
            ))}
          </div>

          <button disabled={loading} className={btnCls}>{loading ? 'Verifying...' : 'Verify code'}</button>

          <div className='flex justify-between text-sm'>
            <button type='button' onClick={() => setStep(0)} className='text-slate-500 hover:text-slate-700'>Change email</button>
            {cooldown > 0 ? (
              <span className='text-slate-400'>Resend in {cooldown}s</span>
            ) : (
              <button type='button' onClick={sendCode} className='text-teal-700 font-medium hover:underline'>Resend code</button>
            )}
          </div>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={resetPassword} className='flex flex-col gap-4'>
          <div>
            <h2 className='text-xl font-semibold text-slate-800'>Create new password</h2>
            <p className='text-sm text-slate-500 mt-1'>Choose a strong password you have not used before.</p>
          </div>

          <div>
            <label className='text-sm text-slate-600'>New password</label>
            <div className='relative mt-1'>
              <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} pr-16`} required />
              <button type='button' onClick={() => setShow(!show)} className='absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500'>
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
            <div className='grid grid-cols-2 gap-x-3 gap-y-1 mt-2'>
              {rules.map((r) => (
                <p key={r.label} className={`text-xs ${r.ok ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {r.ok ? '✓' : '○'} {r.label}
                </p>
              ))}
            </div>
          </div>

          <div>
            <label className='text-sm text-slate-600'>Confirm password</label>
            <input type={show ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={`${inputCls} mt-1`} required />
          </div>

          <button disabled={loading} className={btnCls}>{loading ? 'Updating...' : 'Update password'}</button>
        </form>
      )}

      <button type='button' onClick={onBack} className='mt-6 w-full text-sm text-slate-500 hover:text-slate-700'>
        ← Back to login
      </button>
    </div>
  )
}

export default ForgotPassword