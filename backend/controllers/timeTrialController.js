import mongoose from 'mongoose'
import TimeTrial from '../models/TimeTrial.js'
import User from '../models/User.js'

const parseValidDate = (value) => {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const populateTimeTrial = (query) =>
  query
    .populate('athleteId', 'name email role eventCategories yearOfStudy group color initials')
    .populate('recordedBy', 'name role')

const isJumpCategory = (eventCategory = '') => {
  const lower = eventCategory.toLowerCase()
  return lower.includes('jump') || lower.includes('throw') || lower.includes('vault')
}

const computePersonalBests = (trials) => {
  const bests = {}
  for (const trial of trials) {
    const category = trial.eventCategory
    const value = trial.timingInSeconds
    if (bests[category] === undefined) {
      bests[category] = value
      continue
    }
    bests[category] = isJumpCategory(category)
      ? Math.max(bests[category], value)
      : Math.min(bests[category], value)
  }
  return bests
}

// POST /api/timetrials (Captain only)
export const createTimeTrial = async (req, res, next) => {
  try {
    const {
      athleteId,
      eventCategory,
      event,
      timingInSeconds,
      time,
      trialDate,
      date,
      week,
      notes,
    } = req.body

    if (!athleteId || !mongoose.isValidObjectId(athleteId)) {
      return res.status(400).json({ message: 'Valid athleteId is required' })
    }

    const athlete = await User.findById(athleteId)
    if (!athlete) {
      return res.status(404).json({ message: 'Athlete not found' })
    }

    const resolvedCategory =
      typeof eventCategory === 'string' && eventCategory.trim()
        ? eventCategory.trim()
        : typeof event === 'string'
          ? event.trim()
          : ''

    if (!resolvedCategory) {
      return res.status(400).json({ message: 'Event category is required' })
    }

    const rawTiming = timingInSeconds !== undefined ? timingInSeconds : time
    const numericTiming = Number(rawTiming)
    if (!Number.isFinite(numericTiming) || numericTiming <= 0 || numericTiming > 86400) {
      return res.status(400).json({
        message: 'timingInSeconds must be a valid positive number between 0.01 and 86400',
      })
    }

    const parsedDate = parseValidDate(trialDate || date)
    if (!parsedDate) {
      return res.status(400).json({ message: 'Valid trialDate is required' })
    }

    let resolvedWeek
    if (week !== undefined && week !== '') {
      const numericWeek = Number(week)
      if (!Number.isInteger(numericWeek) || numericWeek < 1 || numericWeek > 53) {
        return res.status(400).json({ message: 'week must be an integer between 1 and 53' })
      }
      resolvedWeek = numericWeek
    }

    const created = await TimeTrial.create({
      athleteId,
      eventCategory: resolvedCategory,
      timingInSeconds: numericTiming,
      trialDate: parsedDate,
      ...(resolvedWeek !== undefined ? { week: resolvedWeek } : {}),
      notes: typeof notes === 'string' ? notes.trim() : '',
      recordedBy: req.user._id,
    })

    const populated = await populateTimeTrial(TimeTrial.findById(created._id))

    return res.status(201).json({
      message: 'Time-trial result recorded',
      timeTrial: populated,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/timetrials (Authenticated team members)
export const getTimeTrials = async (req, res, next) => {
  try {
    const filter = {}

    if (req.query.athleteId) {
      if (!mongoose.isValidObjectId(req.query.athleteId)) {
        return res.status(400).json({ message: 'Invalid athleteId filter' })
      }
      filter.athleteId = req.query.athleteId
    }

    if (req.query.eventCategory && String(req.query.eventCategory) !== 'All events') {
      filter.eventCategory = String(req.query.eventCategory).trim()
    }

    if (req.query.week !== undefined && req.query.week !== '') {
      const numericWeek = Number(req.query.week)
      if (!Number.isInteger(numericWeek) || numericWeek < 1 || numericWeek > 53) {
        return res.status(400).json({ message: 'Invalid week filter' })
      }
      filter.week = numericWeek
    }

    const timeTrials = await populateTimeTrial(
      TimeTrial.find(filter).sort({ trialDate: -1, createdAt: -1 }),
    )

    return res.status(200).json({
      count: timeTrials.length,
      timeTrials,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/timetrials/my (Authenticated user's own history)
export const getMyTimeTrials = async (req, res, next) => {
  try {
    const timeTrials = await populateTimeTrial(
      TimeTrial.find({ athleteId: req.user._id }).sort({ trialDate: -1, createdAt: -1 }),
    )

    return res.status(200).json({
      count: timeTrials.length,
      personalBests: computePersonalBests(timeTrials),
      timeTrials,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/timetrials/athlete/:athleteId (Authenticated team members)
export const getAthleteTimeTrials = async (req, res, next) => {
  try {
    const { athleteId } = req.params
    if (!mongoose.isValidObjectId(athleteId)) {
      return res.status(400).json({ message: 'Invalid athleteId format' })
    }

    const athlete = await User.findById(athleteId).select(
      'name email role eventCategories yearOfStudy group color initials',
    )
    if (!athlete) {
      return res.status(404).json({ message: 'Athlete not found' })
    }

    const timeTrials = await populateTimeTrial(
      TimeTrial.find({ athleteId }).sort({ trialDate: -1, createdAt: -1 }),
    )

    return res.status(200).json({
      athlete,
      count: timeTrials.length,
      personalBests: computePersonalBests(timeTrials),
      timeTrials,
    })
  } catch (error) {
    return next(error)
  }
}
