import User from '../models/User.js'
import { verifyToken } from '../utils/token.js'

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Not authorized: missing authentication token',
    })
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    return res.status(401).json({
      message: 'Not authorized: empty authentication token',
    })
  }

  try {
    const decoded = verifyToken(token)
    const user = await User.findById(decoded.id).select('-password')

    if (!user) {
      return res.status(401).json({
        message: 'Not authorized: user account not found',
      })
    }

    req.user = user
    return next()
  } catch (error) {
    if (error.message.includes('JWT_SECRET')) {
      return next(error)
    }
    return res.status(401).json({
      message: 'Not authorized: invalid or expired token',
    })
  }
}

export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: 'Not authorized: authentication required',
    })
  }

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: 'Forbidden: you do not have permission to perform this action',
    })
  }

  return next()
}

export const requireCaptain = authorize('Captain')
