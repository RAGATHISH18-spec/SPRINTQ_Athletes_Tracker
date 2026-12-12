import User from '../models/User.js'
import { sanitizeUser } from '../utils/userHelpers.js'

// GET /api/team
export const getTeam = async (_req, res, next) => {
  try {
    const members = await User.find({}).sort({ role: -1, name: 1 })
    const sanitizedMembers = members.map(sanitizeUser)

    const captainsCount = sanitizedMembers.filter((m) => m.role === 'Captain').length
    const athletesCount = sanitizedMembers.filter((m) => m.role === 'Athlete').length

    const groups = {
      Senior: sanitizedMembers.filter((m) => m.group === 'Senior').length,
      U18: sanitizedMembers.filter((m) => m.group === 'U18').length,
      Development: sanitizedMembers.filter((m) => m.group === 'Development').length,
    }

    const eventBreakdown = {}
    for (const member of sanitizedMembers) {
      for (const category of member.eventCategories || []) {
        eventBreakdown[category] = (eventBreakdown[category] || 0) + 1
      }
    }

    return res.status(200).json({
      summary: {
        totalMembers: sanitizedMembers.length,
        captainsCount,
        athletesCount,
        groups,
        eventBreakdown,
      },
      members: sanitizedMembers,
    })
  } catch (error) {
    return next(error)
  }
}
