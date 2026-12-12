import express from 'express'
import {
  createTimeTrial,
  getAthleteTimeTrials,
  getMyTimeTrials,
  getTimeTrials,
} from '../controllers/timeTrialController.js'
import { protect, requireCaptain } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.get('/my', getMyTimeTrials)
router.get('/athlete/:athleteId', getAthleteTimeTrials)
router.get('/', getTimeTrials)
router.post('/', requireCaptain, createTimeTrial)

export default router
