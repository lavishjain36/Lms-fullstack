import mongoose from 'mongoose'
import dotenv from 'dotenv'
import courseModel from '../models/courseModel.js'

dotenv.config()
const args = process.argv.slice(2)
const valueOf = (flag) => {
  const i = args.indexOf(flag)
  return i >= 0 ? args[i + 1] : null
}
const clearTitle = valueOf('--clear')
const keepTitle = valueOf('--keep')
const clearAll = args.includes('--clear-all')

const summarise = (courses) =>
  courses.map((c) => {
    let sessions = 0, recordings = 0, notes = 0, dated = 0, reviews = 0
    let sample = ''

    for (const m of c.modules) {
      for (const s of m.sessions) {
        sessions += 1
        if (s.recordingUrl) {
          recordings += 1
          if (!sample) sample = s.recordingUrl.slice(0, 45)
        }
        if (s.notesUrl) notes += 1
        if (s.date) dated += 1
        reviews += s.reviews.length
      }
    }
    return { title: c.title, sessions, recordings, notes, dated, reviews, sample }
  })

const clearCourse = async (course) => {
  for (const m of course.modules) {
    m.recordingUrl = ''
    m.notesUrl = ''
    for (const s of m.sessions) {
      s.recordingUrl = ''
      s.notesUrl = ''
      s.date = ''
      s.time = ''
      s.reviews = []
    }
  }
  await course.save()
  
}

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'LMS' })

  const courses = await courseModel.find({}).sort({ createdAt: 1 })

  
  console.table(summarise(courses))

  let targets = []

  if (clearAll) {
    if (keepTitle && !courses.some((c) => c.title === keepTitle)) {
      
      process.exit(1)
    }
    targets = courses.filter((c) => c.title !== keepTitle)
  } else if (clearTitle) {
    const course = courses.find((c) => c.title === clearTitle)
    if (!course) {
      
      process.exit(1)
    }
    targets = [course]
  }

  if (targets.length) {
    for (const c of targets) await clearCourse(c)

    const after = await courseModel.find({}).sort({ createdAt: 1 })
    
    console.table(summarise(after))
  }

  process.exit(0)
}

run()