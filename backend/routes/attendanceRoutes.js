import express from 'express'
import {
  getAllAttendance,
  getAttendanceById,
  getMyAttendance,
  markAttendance,
  updateAttendanceById,
} from '../controllers/attendanceController.js'
import { protect, requireCaptain } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

// Must come before /:id so "my" is not treated as an ObjectId
router.get('/my', getMyAttendance)

router.post('/', requireCaptain, markAttendance)
router.get('/', requireCaptain, getAllAttendance)
router.get('/:id', requireCaptain, getAttendanceById)
router.put('/:id', requireCaptain, updateAttendanceById)

export default router
