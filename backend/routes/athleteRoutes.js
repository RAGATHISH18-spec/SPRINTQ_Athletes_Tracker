import express from 'express'
import {
  createAthlete,
  getAthleteById,
  getAthletes,
  updateAthlete,
} from '../controllers/athleteController.js'
import { protect, requireCaptain } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.get('/', getAthletes)
router.post('/', requireCaptain, createAthlete)
router.get('/:id', getAthleteById)
router.put('/:id', updateAthlete)

export default router
