import React, { useContext, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AdminContext } from '../../context/AdminContext'
import { assets } from '../../assets/assets_admin/assets'

const AddTutor = () => {
  const [tutorImg, setTutorImg] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [experience, setExperience] = useState('1')
  const [fees, setFees] = useState('')
  const [about, setAbout] = useState('')
  const [subject, setSubject] = useState('Mathematics')
  const [education, setEducation] = useState('')
  const [institution, setInstitution] = useState('')
  const [country, setCountry] = useState('')
  const [expertise, setExpertise] = useState('')
  const [languages, setLanguages] = useState('')
  const [address1, setAddress1] = useState('')
  const [address2, setAddress2] = useState('')
  const [loading, setLoading] = useState(false)

  const { backendUrl, aToken } = useContext(AdminContext)

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    setLoading(true)

    try {
      if (!tutorImg) {
        return toast.error('Image Not Selected')
      }

      const formData = new FormData()
      formData.append('image', tutorImg)
      formData.append('name', name)
      formData.append('email', email)
      formData.append('password', password)
      formData.append('experience', experience)
      formData.append('fees', Number(fees))
      formData.append('about', about)
      formData.append('subject', subject)
      formData.append('degree', education)
      formData.append('institution', institution)
      formData.append('country', country)
      formData.append('expertise', expertise)
      formData.append('languages', languages)
      formData.append('address', JSON.stringify({ line1: address1, line2: address2 }))

    
      formData.forEach((value, key) => {
        
      })

      const { data } = await axios.post(backendUrl + '/api/admin/add-tutor', formData, { headers: { aToken } })

      if (data.success) {
        toast.success(data.message)
        setTutorImg(false)
        setName('')
        setPassword('')
        setShowPassword(false)
        setEmail('')
        setAddress1('')
        setAddress2('')
        setEducation('')
        setInstitution('')
        setCountry('')
        setExpertise('')
        setLanguages('')
        setExperience('1')
        setAbout('')
        setFees('')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
      
    } finally {
      setLoading(false)
    }
  }

  const inputCls =
    'border border-gray-300 rounded-lg px-3 py-2 outline-none transition-all duration-200 ' +
    'hover:border-primary/60 focus:border-primary focus:ring-4 focus:ring-primary/15'

  const label = 'text-sm font-medium text-gray-700'

  return (
    <form onSubmit={onSubmitHandler} className='m-5 w-full'>
      <p className='mb-3 text-xl font-semibold text-gray-800'>Add Tutor</p>

      <div className='form-enter custom-scroll bg-white px-8 py-8 border border-gray-200 rounded-2xl shadow-sm w-full max-w-4xl max-h-[80vh] overflow-y-scroll'>

        
        <div className='flex items-center gap-5 mb-8 text-gray-500'>
          <label htmlFor='tutor-img' className='group relative cursor-pointer'>
            <img
              className='w-20 h-20 object-cover bg-gray-100 rounded-full ring-2 ring-gray-200 transition-all duration-300 group-hover:ring-primary group-hover:scale-105'
              src={tutorImg ? URL.createObjectURL(tutorImg) : assets.upload_area}
              alt=''
            />
            <span className='absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white text-xs opacity-0 transition-opacity duration-300 group-hover:opacity-100'>
              {tutorImg ? 'Change' : 'Upload'}
            </span>
          </label>
          <input onChange={(e) => setTutorImg(e.target.files[0])} type='file' id='tutor-img' accept='image/*' hidden />
          <p className='leading-snug'>Upload tutor <br /> picture</p>
        </div>

        <div className='flex flex-col lg:flex-row items-start gap-10 text-gray-600'>
          <div className='w-full lg:flex-1 flex flex-col gap-4'>
            <div className='flex flex-col gap-1'>
              <p className={label}>Tutor name</p>
              <input onChange={(e) => setName(e.target.value)} value={name} className={inputCls} type='text' placeholder='Name' required />
            </div>
            <div className='flex flex-col gap-1'>
              <p className={label}>Tutor email</p>
              <input onChange={(e) => setEmail(e.target.value)} value={email} className={inputCls} type='email' placeholder='Your email' required />
            </div>

            
            <div className='flex flex-col gap-1'>
              <p className={label}>Tutor password</p>
              <div className='relative'>
                <input
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  className={`${inputCls} w-full pr-11`}
                  type={showPassword ? 'text' : 'password'}
                  placeholder='Password'
                  required
                />
                <button
                  type='button'
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-primary'
                >
                  {showPassword ? (
                    
                    <svg xmlns='http://www.w3.org/2000/svg' className='w-5 h-5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth='1.8'>
                      <path strokeLinecap='round' strokeLinejoin='round' d='M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.1A9.7 9.7 0 0112 5c4.5 0 8.3 3 9.5 7a9.8 9.8 0 01-3.2 4.6M6.1 6.1A9.8 9.8 0 002.5 12c1.2 4 5 7 9.5 7 1.6 0 3.1-.4 4.4-1.1' />
                    </svg>
                  ) : (
                
                    <svg xmlns='http://www.w3.org/2000/svg' className='w-5 h-5' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth='1.8'>
                      <path strokeLinecap='round' strokeLinejoin='round' d='M2.5 12C3.7 8 7.5 5 12 5s8.3 3 9.5 7c-1.2 4-5 7-9.5 7s-8.3-3-9.5-7z' />
                      <circle cx='12' cy='12' r='3' />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className='flex flex-col gap-1'>
              <p className={label}>Experience</p>
              <select onChange={(e) => setExperience(e.target.value)} value={experience} className={inputCls}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((y) => (
                  <option key={y} value={y}>{y} {y === 1 ? 'Year' : 'Years'}</option>
                ))}
              </select>
            </div>
            <div className='flex flex-col gap-1'>
              <p className={label}>Fees per session</p>
              <input onChange={(e) => setFees(e.target.value)} value={fees} className={inputCls} type='number' placeholder='Your fees' required />
            </div>
          </div>

          <div className='w-full lg:flex-1 flex flex-col gap-4'>
            <div className='flex flex-col gap-1'>
              <p className={label}>Subject</p>
              <select onChange={(e) => setSubject(e.target.value)} value={subject} className={inputCls}>
                {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'Social Science', 'French', 'German'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className='flex flex-col gap-1'>
              <p className={label}>Education</p>
              <input onChange={(e) => setEducation(e.target.value)} value={education} className={inputCls} type='text' placeholder='Education' required />
            </div>
            <div className='flex flex-col gap-1'>
              <p className={label}>Institution</p>
              <input onChange={(e) => setInstitution(e.target.value)} value={institution} className={inputCls} type='text' placeholder='College / University' />
            </div>
            <div className='flex flex-col gap-1'>
              <p className={label}>Country</p>
              <input onChange={(e) => setCountry(e.target.value)} value={country} className={inputCls} type='text' placeholder='Country' />
            </div>
            <div className='flex flex-col gap-1'>
              <p className={label}>Expertise</p>
              <input onChange={(e) => setExpertise(e.target.value)} value={expertise} className={inputCls} type='text' placeholder='e.g. Class 12 Physics, NEET' />
            </div>
            <div className='flex flex-col gap-1'>
              <p className={label}>Languages</p>
              <input onChange={(e) => setLanguages(e.target.value)} value={languages} className={inputCls} type='text' placeholder='Tamil, English (comma separated)' />
            </div>
            <div className='flex flex-col gap-2'>
              <p className={label}>Address</p>
              <input onChange={(e) => setAddress1(e.target.value)} value={address1} className={inputCls} type='text' placeholder='Address 1' required />
              <input onChange={(e) => setAddress2(e.target.value)} value={address2} className={inputCls} type='text' placeholder='Address 2' required />
            </div>
          </div>
        </div>

        <div>
          <p className={`${label} mt-5 mb-1`}>About me</p>
          <textarea onChange={(e) => setAbout(e.target.value)} value={about} className={`${inputCls} w-full px-4 pt-2`} placeholder='Write about yourself' rows={5} required />
        </div>

        <button
          type='submit'
          disabled={loading}
          className='mt-6 inline-flex items-center gap-2 bg-primary px-10 py-3 text-white rounded-full font-medium transition-all duration-200 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed'
        >
          {loading && <span className='w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin' />}
          {loading ? 'Adding...' : 'Add tutor'}
        </button>
      </div>
    </form>
  )
}

export default AddTutor