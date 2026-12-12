import express from 'express'
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent,
} from '../controllers/eventController.js'
import { protect, requireCaptain } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.get('/', getEvents)
router.get('/:id', getEventById)
router.post('/', requireCaptain, createEvent)
router.put('/:id', requireCaptain, updateEvent)
router.delete('/:id', requireCaptain, deleteEvent)

export default router
