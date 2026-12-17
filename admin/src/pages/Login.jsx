import React, { useContext, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AdminContext } from '../context/AdminContext'
import { TutorContext } from '../context/TutorContext'
import ForgotPassword from '../components/ForgotPassword'

const Login = () => {
  const { setAToken, backendUrl } = useContext(AdminContext)
  const { setTToken } = useContext(TutorContext)

  const [state, setState] = useState('Admin') 
  const [forgot, setForgot] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const isAdmin = state === 'Admin'

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isAdmin) {
        const { data } = await axios.post(backendUrl + '/api/admin/login', { email, password })
        if (data.success) {
          localStorage.setItem('aToken', data.token)
          setAToken(data.token)
        } else {
          toast.error(data.message)
        }
      } else {
        const { data } = await axios.post(backendUrl + '/api/tutor/login', { email, password })
        if (data.success) {
          localStorage.setItem('tToken', data.token)
          setTToken(data.token)
        } else {
          toast.error(data.message)
        }
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const switchRole = () => {
    setState(isAdmin ? 'Tutor' : 'Admin')
    setForgot(false)
    setEmail('')
    setPassword('')
    setShow(false)
  }

  const inputCls =
    'w-full border border-zinc-300 rounded-lg px-3.5 py-3 mt-1.5 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20'

  return (
    <div className='min-h-screen flex items-center justify-center bg-white px-4'>
      <div className='w-full max-w-[480px] bg-white rounded-2xl border border-zinc-100 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.18)] p-10 text-zinc-700'>
        {forgot && !isAdmin ? (
          <ForgotPassword apiBase={backendUrl + '/api/tutor'} onBack={() => setForgot(false)} />
        ) : (
          <form onSubmit={onSubmitHandler} className='flex flex-col'>
            <h1 className='text-3xl font-semibold text-center mb-6'>
              <span className='bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent'>{state}</span>{' '}
              <span className='text-zinc-800'>Login</span>
            </h1>

            <div className='mb-5'>
              <label className='text-[15px]'>Email</label>
              <input
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                required
              />
            </div>

            <div className='mb-6'>
              <div className='flex items-center justify-between'>
                <label className='text-[15px]'>Password</label>
                
                {!isAdmin && (
                  <button
                    type='button'
                    onClick={() => setForgot(true)}
                    className='text-sm font-medium text-teal-700 hover:underline'
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className='relative'>
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputCls} pr-16`}
                  required
                />
                <button
                  type='button'
                  onClick={() => setShow(!show)}
                  className='absolute right-3 top-1/2 -translate-y-1/2 mt-0.5 text-sm font-medium text-teal-700'
                >
                  {show ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className='w-full py-3.5 rounded-lg text-white text-base font-semibold bg-gradient-to-r from-emerald-500 to-blue-600 hover:opacity-95 disabled:opacity-60 transition'
            >
              {loading ? 'Please wait...' : 'Login'}
            </button>

            <p className='mt-6'>
              {isAdmin ? 'Tutor Login? ' : 'Admin Login? '}
              <button
                type='button'
                onClick={switchRole}
                className='text-teal-700 font-medium underline underline-offset-2'
              >
                Click here
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}

export default Login