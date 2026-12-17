import express from 'express'
import authUser from '../middlewares/authUser.js'
import upload from '../middlewares/multer.js'
import {
  registerUser, loginUser, getProfile, updateProfile,
  bookSession, listSessions, cancelSession,
  paymentRazorpay, verifyRazorpay,
  addReview, getTutorReviews, getStudentSessions,
} from '../controllers/userController.js'
import { userReset } from '../controllers/passwordResetController.js'
import { studentMeetToken } from '../controllers/meetController.js'
import {
  createCourseOrder,
  verifyCoursePayment,
  getMyCourses,
  getCourseById,
  addDoubt,
  getCourseDoubts,
  addSessionReview,
} from '../controllers/courseController.js'
import { myCoursePayments } from '../controllers/userPaymentController.js'
import {
  listCourseQuizzes,
  getQuizForStudent,
  submitQuiz,
  courseLeaderboard,
  courseCertificate,
} from '../controllers/quizController.js'

const userRouter = express.Router()

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.post('/forgot-password', userReset.forgotPassword)
userRouter.post('/verify-otp', userReset.verifyOtp)
userRouter.post('/reset-password', userReset.resetPassword)
userRouter.get('/get-profile', authUser, getProfile)
userRouter.post('/update-profile', authUser, upload.single('image'), updateProfile)
userRouter.post('/book-session', authUser, bookSession)
userRouter.get('/sessions', authUser, listSessions)
userRouter.post('/cancel-session', authUser, cancelSession)
userRouter.post('/payment-razorpay', authUser, paymentRazorpay)
userRouter.post('/verifyRazorpay', authUser, verifyRazorpay)
userRouter.post('/add-review', authUser, addReview)
userRouter.get('/tutor-reviews/:tutorId', getTutorReviews)
userRouter.post('/meet-token', authUser, studentMeetToken)
userRouter.get('/student-sessions', authUser, getStudentSessions)

userRouter.post('/course-order', authUser, createCourseOrder)
userRouter.post('/course-verify', authUser, verifyCoursePayment)
userRouter.get('/my-courses', authUser, getMyCourses)
userRouter.get('/course/:id', authUser, getCourseById)
userRouter.post('/add-doubt', authUser, addDoubt)
userRouter.get('/course-doubts/:courseId', authUser, getCourseDoubts)
userRouter.post('/session-review', authUser, addSessionReview)
userRouter.get('/my-payments', authUser, myCoursePayments)

userRouter.get('/course-quizzes/:courseId', authUser, listCourseQuizzes)
userRouter.get('/quiz/:quizId', authUser, getQuizForStudent)
userRouter.post('/quiz-submit', authUser, submitQuiz)
userRouter.get('/course-leaderboard/:courseId', authUser, courseLeaderboard)
userRouter.get('/course-certificate/:courseId', authUser, courseCertificate)

export default userRouter