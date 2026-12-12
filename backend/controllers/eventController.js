import mongoose from 'mongoose'
import UpcomingEvent from '../models/UpcomingEvent.js'

const VALID_CATEGORIES = ['Competition', 'Training', 'Team event', 'Trials', 'Other']

const parseValidDate = (value) => {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const populateEvent = (query) => query.populate('createdBy', 'name role email')

// POST /api/events (Captain only)
export const createEvent = async (req, res, next) => {
  try {
    const {
      eventName,
      title,
      eventCategory,
      category,
      date,
      time,
      location,
      place,
      description,
    } = req.body

    const resolvedName =
      typeof eventName === 'string' && eventName.trim()
        ? eventName.trim()
        : typeof title === 'string'
          ? title.trim()
          : ''

    const resolvedCategory =
      typeof eventCategory === 'string' && eventCategory.trim()
        ? eventCategory.trim()
        : typeof category === 'string'
          ? category.trim()
          : ''

    const resolvedLocation =
      typeof location === 'string' && location.trim()
        ? location.trim()
        : typeof place === 'string'
          ? place.trim()
          : ''

    if (!VALID_CATEGORIES.includes(resolvedCategory)) {
      return res.status(400).json({
        message: `eventCategory must be one of: ${VALID_CATEGORIES.join(', ')}`,
      })
    }

    const parsedDate = parseValidDate(date)
    if (!parsedDate) {
      return res.status(400).json({ message: 'Valid event date is required' })
    }

    const created = await UpcomingEvent.create({
      eventName: resolvedName,
      eventCategory: resolvedCategory,
      date: parsedDate,
      ...(typeof time === 'string' && time.trim() ? { time: time.trim() } : {}),
      location: resolvedLocation,
      description: typeof description === 'string' ? description.trim() : '',
      createdBy: req.user._id,
    })

    const populated = await populateEvent(UpcomingEvent.findById(created._id))

    return res.status(201).json({
      message: 'Event created',
      event: populated,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/events (Authenticated team members)
export const getEvents = async (req, res, next) => {
  try {
    const filter = {}

    if (req.query.eventCategory && String(req.query.eventCategory) !== 'All events') {
      filter.eventCategory = String(req.query.eventCategory).trim()
    }

    if (req.query.upcoming === 'true') {
      const now = new Date()
      const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
      filter.date = { $gte: todayUtc }
    }

    const events = await populateEvent(UpcomingEvent.find(filter).sort({ date: 1, createdAt: -1 }))

    return res.status(200).json({
      count: events.length,
      events,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/events/:id (Authenticated team members)
export const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid event ID format' })
    }

    const event = await populateEvent(UpcomingEvent.findById(id))
    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    return res.status(200).json({
      event,
    })
  } catch (error) {
    return next(error)
  }
}

// PUT /api/events/:id (Captain only)
export const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid event ID format' })
    }

    const event = await UpcomingEvent.findById(id)
    if (!event) {
      return res.status(404).json({ message: 'Event not found' })
    }

    const {
      eventName,
      title,
      eventCategory,
      category,
      date,
      time,
      location,
      place,
      description,
    } = req.body

    const resolvedName =
      typeof eventName === 'string' && eventName.trim()
        ? eventName.trim()
        : typeof title === 'string' && title.trim()
          ? title.trim()
          : ''
    if (resolvedName) event.eventName = resolvedName

    const resolvedCategory =
      typeof eventCategory === 'string' && eventCategory.trim()
        ? eventCategory.trim()
        : typeof category === 'string' && category.trim()
          ? category.trim()
          : ''
    if (resolvedCategory) {
      if (!VALID_CATEGORIES.includes(resolvedCategory)) {
        return res.status(400).json({
          message: `eventCategory must be one of: ${VALID_CATEGORIES.join(', ')}`,
        })
      }
      event.eventCategory = resolvedCategory
    }

    if (date !== undefined) {
      const parsedDate = parseValidDate(date)
      if (!parsedDate) {
        return res.status(400).json({ message: 'Invalid event date' })
      }
      event.date = parsedDate
    }

    if (typeof time === 'string' && time.trim()) {
      event.time = time.trim()
    }

    const resolvedLocation =
      typeof location === 'string' && location.trim()
        ? location.trim()
        : typeof place === 'string' && place.trim()
          ? place.trim()
          : ''
    if (resolvedLocation) event.location = resolvedLocation

    if (typeof description === 'string') {
      event.description = description.trim()
    }

    await event.save()

    const populated = await populateEvent(UpcomingEvent.findById(event._id))

    return res.status(200).json({
      message: 'Event updated',
      event: populated,
    })
  } catch (error) {
    return next(error)
  }
}

// DELETE /api/events/:id (Captain only)
export const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid event ID format' })
    }

    const deleted = await UpcomingEvent.findByIdAndDelete(id)
    if (!deleted) {
      return res.status(404).json({ message: 'Event not found' })
    }

    return res.status(200).json({
      message: 'Event deleted',
      id: deleted._id.toString(),
    })
  } catch (error) {
    return next(error)
  }
}
