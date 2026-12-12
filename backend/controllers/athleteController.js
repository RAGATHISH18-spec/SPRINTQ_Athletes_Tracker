import crypto from 'node:crypto'
import mongoose from 'mongoose'
import User from '../models/User.js'
import { normalizeEventCategories, sanitizeUser } from '../utils/userHelpers.js'

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// GET /api/athletes
export const getAthletes = async (req, res, next) => {
  try {
    const { role, eventCategory, group, search } = req.query
    const filter = {}

    if (role && ['Captain', 'Athlete'].includes(String(role))) {
      filter.role = String(role)
    }
    if (group && ['Senior', 'U18', 'Development'].includes(String(group))) {
      filter.group = String(group)
    }
    if (eventCategory && String(eventCategory).trim() && String(eventCategory) !== 'All events') {
      filter.eventCategories = { $regex: escapeRegex(String(eventCategory).trim()), $options: 'i' }
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i')
      filter.$or = [{ name: regex }, { email: regex }, { eventCategories: regex }, { role: regex }]
    }

    const users = await User.find(filter).sort({ role: -1, name: 1 })

    return res.status(200).json({
      count: users.length,
      athletes: users.map(sanitizeUser),
    })
  } catch (error) {
    return next(error)
  }
}

// POST /api/athletes (Captain only)
export const createAthlete = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      yearOfStudy,
      year,
      eventCategories,
      event,
      role,
      group,
      profileImage,
      color,
    } = req.body

    const normalizedName = typeof name === 'string' ? name.trim() : ''
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    const resolvedYear =
      typeof yearOfStudy === 'string' ? yearOfStudy.trim() : typeof year === 'string' ? year.trim() : ''

    if (!normalizedName || !normalizedEmail || !resolvedYear) {
      return res.status(400).json({
        message: 'Name, email, and year of study are required',
      })
    }

    const existing = await User.findOne({ email: normalizedEmail })
    if (existing) {
      return res.status(409).json({
        message: 'A team member with this email already exists',
      })
    }

    const assignedRole = role === 'Captain' ? 'Captain' : 'Athlete'
    const resolvedPassword =
      typeof password === 'string' && password.length >= 8
        ? password
        : crypto.randomBytes(16).toString('hex')

    const created = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: resolvedPassword,
      role: assignedRole,
      eventCategories: normalizeEventCategories(eventCategories, event),
      yearOfStudy: resolvedYear,
      profileImage: typeof profileImage === 'string' ? profileImage.trim() : '',
      ...(typeof group === 'string' && group.trim() ? { group: group.trim() } : {}),
      ...(typeof color === 'string' && color.trim() ? { color: color.trim() } : {}),
    })

    return res.status(201).json({
      athlete: sanitizeUser(created),
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/athletes/:id
export const getAthleteById = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid athlete ID format' })
    }

    const isCaptain = req.user.role === 'Captain'
    const isSelf = req.user._id.toString() === id
    if (!isCaptain && !isSelf) {
      return res.status(403).json({
        message: 'Forbidden: athletes can only access their own private profile',
      })
    }

    const athlete = await User.findById(id)
    if (!athlete) {
      return res.status(404).json({ message: 'Athlete not found' })
    }

    return res.status(200).json({
      athlete: sanitizeUser(athlete),
    })
  } catch (error) {
    return next(error)
  }
}

// PUT /api/athletes/:id
export const updateAthlete = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid athlete ID format' })
    }

    const isCaptain = req.user.role === 'Captain'
    const isSelf = req.user._id.toString() === id

    if (!isCaptain && !isSelf) {
      return res.status(403).json({
        message: 'Forbidden: you can only update your own profile',
      })
    }

    if (!isCaptain && req.body.role !== undefined && req.body.role !== req.user.role) {
      return res.status(403).json({
        message: 'Forbidden: only captains can change user roles',
      })
    }

    const athlete = await User.findById(id)
    if (!athlete) {
      return res.status(404).json({ message: 'Athlete not found' })
    }

    const {
      name,
      email,
      eventCategories,
      event,
      yearOfStudy,
      year,
      profileImage,
      group,
      color,
      role,
    } = req.body

    if (typeof name === 'string' && name.trim()) {
      athlete.name = name.trim()
    }
    if (isCaptain && typeof email === 'string' && email.trim()) {
      const normalizedEmail = email.trim().toLowerCase()
      if (normalizedEmail !== athlete.email) {
        const duplicate = await User.findOne({ email: normalizedEmail, _id: { $ne: athlete._id } })
        if (duplicate) {
          return res.status(409).json({
            message: 'Another team member already uses this email address',
          })
        }
        athlete.email = normalizedEmail
      }
    }
    if (eventCategories !== undefined || event !== undefined) {
      athlete.eventCategories = normalizeEventCategories(eventCategories, event)
    }
    const resolvedYear =
      typeof yearOfStudy === 'string' ? yearOfStudy.trim() : typeof year === 'string' ? year.trim() : ''
    if (resolvedYear) {
      athlete.yearOfStudy = resolvedYear
    }
    if (typeof profileImage === 'string') {
      athlete.profileImage = profileImage.trim()
    }
    if (typeof group === 'string' && group.trim()) {
      athlete.group = group.trim()
    }
    if (typeof color === 'string' && color.trim()) {
      athlete.color = color.trim()
    }
    if (isCaptain && role !== undefined) {
      if (!['Captain', 'Athlete'].includes(role)) {
        return res.status(400).json({ message: 'Role must be either Captain or Athlete' })
      }
      athlete.role = role
    }

    await athlete.save()

    return res.status(200).json({
      athlete: sanitizeUser(athlete),
    })
  } catch (error) {
    return next(error)
  }
}
