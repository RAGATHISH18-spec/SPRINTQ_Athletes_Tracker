export const toIsoDate = (value) => {
  if (!value) return ''
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toISOString().slice(0, 10)
}

export const computeInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'SQ'

const CATEGORY_COLORS = {
  '100m': 'orange',
  '200m': 'purple',
  '400m': 'blue',
  '800m': 'mint',
  '1500m': 'green',
  'Long Jump': 'blue',
  'High Jump': 'purple',
  Hurdles: 'yellow',
  'All events': 'green',
}

export const mapUser = (raw) => {
  if (!raw) return null
  const id = raw.id || raw._id || ''
  const categories = Array.isArray(raw.eventCategories)
    ? raw.eventCategories
    : raw.event
      ? [raw.event]
      : []

  return {
    ...raw,
    id: String(id),
    _id: String(id),
    eventCategories: categories,
    event: categories[0] || raw.event || 'Track',
    yearOfStudy: raw.yearOfStudy || raw.year || '1st year',
    year: raw.yearOfStudy || raw.year || '1st year',
    group: raw.group || 'Senior',
    color: raw.color || 'mint',
    initials: raw.initials || computeInitials(raw.name),
  }
}

export const mapWorkout = (raw) => {
  const id = raw._id || raw.id
  const category = raw.eventCategory || raw.category || 'All events'
  return {
    ...raw,
    id: String(id),
    _id: String(id),
    eventCategory: category,
    category,
    date: toIsoDate(raw.date),
    group: raw.group || 'All squads',
    location: raw.location || 'Track 1',
    duration: raw.duration || '60 min',
    color: raw.color || CATEGORY_COLORS[category] || 'green',
    published: raw.published !== false,
  }
}

export const mapEvent = (raw) => {
  const id = raw._id || raw.id
  const category = raw.eventCategory || raw.category || 'Competition'
  return {
    ...raw,
    id: String(id),
    _id: String(id),
    eventName: raw.eventName || raw.title || '',
    title: raw.eventName || raw.title || '',
    eventCategory: category,
    category,
    type: category,
    date: toIsoDate(raw.date),
    time: raw.time || '09:00',
    location: raw.location || raw.place || '',
    place: raw.location || raw.place || '',
    color: category === 'Competition' ? 'orange' : category === 'Training' ? 'green' : 'purple',
  }
}

export const mapAttendanceSessions = (sessions = []) => {
  const rows = []
  for (const session of sessions) {
    const date = toIsoDate(session.date)
    const sessionId = String(session._id || session.id)
    for (const entry of session.records || []) {
      const athleteObj = typeof entry.athleteId === 'object' && entry.athleteId !== null ? entry.athleteId : null
      const athleteId = String(athleteObj?._id || athleteObj?.id || entry.athleteId)
      const name = athleteObj?.name || 'Athlete'
      rows.push({
        id: `${sessionId}-${athleteId}`,
        sessionId,
        athleteId,
        name,
        initials: athleteObj?.initials || computeInitials(name),
        group: athleteObj?.group || 'Senior',
        date,
        time: entry.checkInTime || '—',
        status: entry.status,
        color: athleteObj?.color || 'mint',
      })
    }
  }
  return rows
}

export const mapMyAttendanceRecords = (records = [], user) =>
  records.map((entry) => ({
    id: String(entry.id || `${entry.sessionId}-${user?.id}`),
    sessionId: String(entry.sessionId || ''),
    athleteId: String(user?.id || ''),
    name: user?.name || 'You',
    initials: user?.initials || computeInitials(user?.name),
    group: user?.group || 'Senior',
    date: toIsoDate(entry.date),
    time: entry.checkInTime || '—',
    status: entry.status,
    color: user?.color || 'mint',
  }))

export const mapTimeTrials = (rawTrials = []) => {
  // Sort ascending briefly to compute delta vs previous trial for the same athlete & event
  const ascending = [...rawTrials].sort((a, b) => {
    const dateCompare = toIsoDate(a.trialDate).localeCompare(toIsoDate(b.trialDate))
    if (dateCompare !== 0) return dateCompare
    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
  })

  const lastByKey = new Map()
  const mapped = ascending.map((raw) => {
    const athleteObj = typeof raw.athleteId === 'object' && raw.athleteId !== null ? raw.athleteId : null
    const athleteId = String(athleteObj?._id || athleteObj?.id || raw.athleteId)
    const event = raw.eventCategory || raw.event || ''
    const time = Number(raw.timingInSeconds ?? raw.time ?? 0)
    const key = `${athleteId}::${event}`
    const prevTime = lastByKey.get(key)
    const change = prevTime !== undefined ? Number((time - prevTime).toFixed(2)) : 0
    lastByKey.set(key, time)

    return {
      ...raw,
      id: String(raw._id || raw.id),
      _id: String(raw._id || raw.id),
      athleteId,
      name: athleteObj?.name || 'Athlete',
      initials: athleteObj?.initials || computeInitials(athleteObj?.name || 'Athlete'),
      color: athleteObj?.color || 'mint',
      event,
      eventCategory: event,
      date: toIsoDate(raw.trialDate || raw.date),
      time,
      timingInSeconds: time,
      change,
    }
  })

  return mapped.sort((a, b) => b.date.localeCompare(a.date))
}
