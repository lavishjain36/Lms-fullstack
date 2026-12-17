import express from 'express'
import upload from '../middlewares/multer.js'
import authAdmin from '../middlewares/authAdmin.js'
import { changeAvailability } from '../controllers/tutorController.js'
import {
  addTutor, loginAdmin, allTutors, sessionsAdmin, sessionCancel, adminDashboard,
  allUsers, toggleUserStatus, toggleTutorStatus, deleteTutor, deleteUser,adminGetAllCourses, 
  adminToggleCourseStatus
} from '../controllers/adminController.js'
import {
  adminCoursesList,
  adminCourseFull,
  adminEditCourse,
  adminSetCourseDisabled,
  adminRemoveSessionReview,
  adminCoursePaymentsList,
} from '../controllers/adminCourseController.js'
import { adminCourseQuizReport } from '../controllers/adminQuizController.js'
const adminRouter = express.Router()

adminRouter.post('/add-tutor', authAdmin, upload.single('image'), addTutor)
adminRouter.post('/login', loginAdmin)
adminRouter.post('/all-tutors', authAdmin, allTutors)
adminRouter.post('/change-availability', authAdmin, changeAvailability)
adminRouter.get('/sessions', authAdmin, sessionsAdmin)
adminRouter.post('/cancel-session', authAdmin, sessionCancel)
adminRouter.get('/dashboard', authAdmin, adminDashboard)
adminRouter.get('/all-users', authAdmin, allUsers)
adminRouter.post('/toggle-user', authAdmin, toggleUserStatus)
adminRouter.post('/toggle-tutor', authAdmin, toggleTutorStatus)
adminRouter.post('/delete-tutor', authAdmin, deleteTutor)
adminRouter.post('/delete-user', authAdmin, deleteUser)
adminRouter.get('/courses', authAdmin, adminGetAllCourses)
adminRouter.post('/toggle-course-status', authAdmin, adminToggleCourseStatus)
adminRouter.get('/courses-overview', authAdmin, adminCoursesList)
adminRouter.get('/course-full/:courseId', authAdmin, adminCourseFull)
adminRouter.post('/course-edit', authAdmin, adminEditCourse)
adminRouter.post('/course-disable', authAdmin, adminSetCourseDisabled)
adminRouter.post('/course-review-remove', authAdmin, adminRemoveSessionReview)
adminRouter.get('/course-payments-list', authAdmin, adminCoursePaymentsList)
adminRouter.get('/course-quiz-report/:courseId', authAdmin, adminCourseQuizReport)
adminRouter.get('/course-quiz-report/:courseId', authAdmin, adminCourseQuizReport)
export default adminRouter