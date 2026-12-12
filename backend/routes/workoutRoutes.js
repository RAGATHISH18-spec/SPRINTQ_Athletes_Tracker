import express from 'express'
import {
  createWorkout,
  deleteWorkout,
  getWorkoutById,
  getWorkouts,
  updateWorkout,
} from '../controllers/workoutController.js'
import { protect, requireCaptain } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.get('/', getWorkouts)
router.get('/:id', getWorkoutById)
router.post('/', requireCaptain, createWorkout)
router.put('/:id', requireCaptain, updateWorkout)
router.delete('/:id', requireCaptain, deleteWorkout)

export default router
