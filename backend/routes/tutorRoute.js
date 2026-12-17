import express from 'express'
import {
    tutorList,
    loginTutor,
    sessionsTutor,
    completeSession,
    cancelSession,
    tutorProfile,
    updateTutorProfile,
    tutorChangeAvailability,
    tutorDashboard,
    myReviews,
    uploadRecording,
} from '../controllers/tutorController.js'
import authTutor from '../middlewares/authTutor.js'
import { tutorReset } from '../controllers/passwordResetController.js'
import { tutorMeetToken } from '../controllers/meetController.js'
import {
    createCourse,
    getTutorCourses,
    updateCourse,
    addModule,
    deleteModule,
    getMyStudents,
    shareCourse,
    setVisibility,
    getPublicCourses,
    setCourseActive,
    deleteCourse,
    updateModule,
    setCoursePrice,
    replyDoubt,
} from '../controllers/courseController.js'

import {
  createQuiz,
  listTutorQuizzes,
  setQuizStatus,
  generateAIQuiz,
  deleteQuiz,
} from '../controllers/quizController.js'

const tutorRouter = express.Router()

tutorRouter.get('/list', tutorList)
tutorRouter.post('/login', loginTutor)
tutorRouter.get('/sessions', authTutor, sessionsTutor)
tutorRouter.post('/complete-session', authTutor, completeSession)
tutorRouter.post('/cancel-session', authTutor, cancelSession)
tutorRouter.get('/profile', authTutor, tutorProfile)
tutorRouter.post('/update-profile', authTutor, updateTutorProfile)
tutorRouter.post('/change-availability', authTutor, tutorChangeAvailability)
tutorRouter.get('/dashboard', authTutor, tutorDashboard)
tutorRouter.get('/reviews', authTutor, myReviews)

tutorRouter.post('/forgot-password', tutorReset.forgotPassword)
tutorRouter.post('/verify-otp', tutorReset.verifyOtp)
tutorRouter.post('/reset-password', tutorReset.resetPassword)

tutorRouter.post('/meet-token', authTutor, tutorMeetToken)
tutorRouter.post('/upload-recording', authTutor, uploadRecording)

tutorRouter.post('/create-course', authTutor, createCourse)
tutorRouter.get('/courses', authTutor, getTutorCourses)
tutorRouter.get('/my-courses', authTutor, getTutorCourses)
tutorRouter.post('/update-course', authTutor, updateCourse)
tutorRouter.post('/add-module', authTutor, addModule)
tutorRouter.post('/delete-module', authTutor, deleteModule)
tutorRouter.post('/update-module', authTutor, updateModule)
tutorRouter.get('/my-students', authTutor, getMyStudents)
tutorRouter.post('/share-course', authTutor, shareCourse)
tutorRouter.post('/course-visibility', authTutor, setVisibility)
tutorRouter.post('/course-active', authTutor, setCourseActive)
tutorRouter.post('/delete-course', authTutor, deleteCourse)
tutorRouter.get('/public-courses', getPublicCourses)
tutorRouter.post('/set-course-price', authTutor, setCoursePrice)
tutorRouter.post('/reply-doubt', authTutor, replyDoubt)

tutorRouter.post('/generate-ai-quiz', authTutor, generateAIQuiz)
tutorRouter.post('/create-quiz', authTutor, createQuiz)
tutorRouter.get('/course-quizzes/:courseId', authTutor, listTutorQuizzes)
tutorRouter.post('/quiz-status', authTutor, setQuizStatus)
tutorRouter.post('/quiz-delete', authTutor, deleteQuiz)

export default tutorRouter