import User from '../models/User.js'
import { generateToken } from '../utils/token.js'
import { normalizeEventCategories, sanitizeUser } from '../utils/userHelpers.js'

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      yearOfStudy,
      year,
      eventCategories,
      event,
      profileImage,
      group,
    } = req.body

    const normalizedName = typeof name === 'string' ? name.trim() : ''
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    const resolvedYear = typeof yearOfStudy === 'string' ? yearOfStudy.trim() : typeof year === 'string' ? year.trim() : ''

    if (!normalizedName || !normalizedEmail || typeof password !== 'string' || !resolvedYear) {
      return res.status(400).json({
        message: 'Name, email, password, and year of study are required',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters',
      })
    }

    const existingUser = await User.findOne({ email: normalizedEmail })
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      })
    }

    // Security: Never trust role supplied by the client during registration.
    // Captain role assignment must be controlled by an authorized administrator or trusted setup process.
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password,
      role: 'Athlete',
      eventCategories: normalizeEventCategories(eventCategories, event),
      yearOfStudy: resolvedYear,
      profileImage: typeof profileImage === 'string' ? profileImage.trim() : '',
      ...(typeof group === 'string' && group.trim() ? { group: group.trim() } : {}),
    })

    const token = generateToken(user)

    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    })
  } catch (error) {
    return next(error)
  }
}

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!normalizedEmail || typeof password !== 'string' || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      })
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password')
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const token = generateToken(user)

    return res.status(200).json({
      token,
      user: sanitizeUser(user),
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/auth/me
export const getMe = async (req, res) => {
  return res.status(200).json({
    user: sanitizeUser(req.user),
  })
}
