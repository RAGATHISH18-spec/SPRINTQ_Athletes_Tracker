export const sanitizeUser = (user) => ({
  id: user._id.toString(),
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  eventCategories: user.eventCategories,
  yearOfStudy: user.yearOfStudy,
  profileImage: user.profileImage,
  group: user.group,
  color: user.color,
  initials: user.initials,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
})

export const normalizeEventCategories = (rawCategories, fallbackEvent) => {
  if (Array.isArray(rawCategories)) {
    return rawCategories.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof rawCategories === 'string' && rawCategories.trim()) {
    return [rawCategories.trim()]
  }
  if (typeof fallbackEvent === 'string' && fallbackEvent.trim()) {
    return [fallbackEvent.trim()]
  }
  return []
}
