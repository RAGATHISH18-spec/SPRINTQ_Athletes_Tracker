import mongoose from 'mongoose'
import User from '../models/User.js'
import Workout from '../models/Workout.js'

const parseValidDate = (value) => {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const validateTargetAthletes = async (targetAthletes) => {
  if (targetAthletes === undefined) return { athleteIds: [] }
  if (!Array.isArray(targetAthletes)) {
    return { error: 'targetAthletes must be an array of athlete IDs' }
  }

  const uniqueIds = [...new Set(targetAthletes.map((id) => String(id).trim()).filter(Boolean))]
  for (const id of uniqueIds) {
    if (!mongoose.isValidObjectId(id)) {
      return { error: `Invalid athlete ID in targetAthletes: ${id}` }
    }
  }

  if (uniqueIds.length > 0) {
    const existingCount = await User.countDocuments({ _id: { $in: uniqueIds } })
    if (existingCount !== uniqueIds.length) {
      return { error: 'One or more targetAthletes do not exist' }
    }
  }

  return { athleteIds: uniqueIds }
}

const populateWorkout = (query) =>
  query
    .populate('createdBy', 'name role email')
    .populate('targetAthletes', 'name email eventCategories yearOfStudy group')

// POST /api/workouts (Captain only)
export const createWorkout = async (req, res, next) => {
  try {
    const {
      title,
      description,
      eventCategory,
      category,
      date,
      targetAthletes,
      instructions,
      group,
      location,
      duration,
      published,
    } = req.body

    const resolvedCategory =
      typeof eventCategory === 'string' && eventCategory.trim()
        ? eventCategory.trim()
        : typeof category === 'string'
          ? category.trim()
          : ''

    const parsedDate = parseValidDate(date)
    if (!parsedDate) {
      return res.status(400).json({ message: 'Valid workout date is required' })
    }

    const { athleteIds, error } = await validateTargetAthletes(targetAthletes)
    if (error) {
      return res.status(400).json({ message: error })
    }

    const workout = await Workout.create({
      title: typeof title === 'string' ? title.trim() : '',
      description: typeof description === 'string' ? description.trim() : '',
      eventCategory: resolvedCategory,
      date: parsedDate,
      createdBy: req.user._id,
      targetAthletes: athleteIds,
      instructions: typeof instructions === 'string' ? instructions.trim() : '',
      ...(typeof group === 'string' && group.trim() ? { group: group.trim() } : {}),
      ...(typeof location === 'string' && location.trim() ? { location: location.trim() } : {}),
      ...(typeof duration === 'string' && duration.trim() ? { duration: duration.trim() } : {}),
      ...(typeof published === 'boolean' ? { published } : {}),
    })

    const populated = await populateWorkout(Workout.findById(workout._id))

    return res.status(201).json({
      message: 'Workout created',
      workout: populated,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/workouts (Captain sees all; Athlete sees published workouts)
export const getWorkouts = async (req, res, next) => {
  try {
    const filter = {}

    if (req.user.role !== 'Captain') {
      filter.published = true
    } else if (req.query.published === 'true' || req.query.published === 'false') {
      filter.published = req.query.published === 'true'
    }

    if (req.query.eventCategory && String(req.query.eventCategory) !== 'All events') {
      filter.eventCategory = String(req.query.eventCategory).trim()
    }

    const workouts = await populateWorkout(Workout.find(filter).sort({ date: -1, createdAt: -1 }))

    return res.status(200).json({
      count: workouts.length,
      workouts,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/workouts/:id
export const getWorkoutById = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid workout ID format' })
    }

    const workout = await populateWorkout(Workout.findById(id))
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' })
    }

    if (req.user.role !== 'Captain' && !workout.published) {
      return res.status(403).json({
        message: 'Forbidden: this workout is not published yet',
      })
    }

    return res.status(200).json({
      workout,
    })
  } catch (error) {
    return next(error)
  }
}

// PUT /api/workouts/:id (Captain only)
export const updateWorkout = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid workout ID format' })
    }

    const workout = await Workout.findById(id)
    if (!workout) {
      return res.status(404).json({ message: 'Workout not found' })
    }

    const {
      title,
      description,
      eventCategory,
      category,
      date,
      targetAthletes,
      instructions,
      group,
      location,
      duration,
      published,
    } = req.body

    if (typeof title === 'string') workout.title = title.trim()
    if (typeof description === 'string') workout.description = description.trim()
    const resolvedCategory =
      typeof eventCategory === 'string' && eventCategory.trim()
        ? eventCategory.trim()
        : typeof category === 'string' && category.trim()
          ? category.trim()
          : ''
    if (resolvedCategory) workout.eventCategory = resolvedCategory

    if (date !== undefined) {
      const parsedDate = parseValidDate(date)
      if (!parsedDate) {
        return res.status(400).json({ message: 'Invalid workout date' })
      }
      workout.date = parsedDate
    }

    if (targetAthletes !== undefined) {
      const { athleteIds, error } = await validateTargetAthletes(targetAthletes)
      if (error) {
        return res.status(400).json({ message: error })
      }
      workout.targetAthletes = athleteIds
    }

    if (typeof instructions === 'string') workout.instructions = instructions.trim()
    if (typeof group === 'string' && group.trim()) workout.group = group.trim()
    if (typeof location === 'string' && location.trim()) workout.location = location.trim()
    if (typeof duration === 'string' && duration.trim()) workout.duration = duration.trim()
    if (typeof published === 'boolean') workout.published = published

    await workout.save()

    const populated = await populateWorkout(Workout.findById(workout._id))

    return res.status(200).json({
      message: 'Workout updated',
      workout: populated,
    })
  } catch (error) {
    return next(error)
  }
}

// DELETE /api/workouts/:id (Captain only)
export const deleteWorkout = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid workout ID format' })
    }

    const deleted = await Workout.findByIdAndDelete(id)
    if (!deleted) {
      return res.status(404).json({ message: 'Workout not found' })
    }

    return res.status(200).json({
      message: 'Workout deleted',
      id: deleted._id.toString(),
    })
  } catch (error) {
    return next(error)
  }
}
