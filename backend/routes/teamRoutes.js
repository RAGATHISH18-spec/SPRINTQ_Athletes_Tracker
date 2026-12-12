import express from 'express'
import { getTeam } from '../controllers/teamController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, getTeam)

export default router
