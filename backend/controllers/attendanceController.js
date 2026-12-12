import mongoose from 'mongoose'
import Attendance from '../models/Attendance.js'
import User from '../models/User.js'

const parseNormalizedUtcDate = (value) => {
  if (!value) return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return null
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()))
}

const validateAndNormalizeRecords = async (records) => {
  if (!Array.isArray(records) || records.length === 0) {
    return { error: 'Attendance records array must contain at least one athlete record' }
  }

  const seenAthleteIds = new Set()
  const normalized = []

  for (const entry of records) {
    const athleteId = entry?.athleteId?.toString().trim()
    const status = entry?.status

    if (!athleteId || !mongoose.isValidObjectId(athleteId)) {
      return { error: `Invalid athleteId in attendance records: ${entry?.athleteId}` }
    }

    if (seenAthleteIds.has(athleteId)) {
      return { error: 'Duplicate attendance records for the same athlete in one session are not allowed' }
    }
    seenAthleteIds.add(athleteId)

    if (!['Present', 'Absent', 'Late'].includes(status)) {
      return { error: `Invalid status "${status}". Must be Present, Absent, or Late` }
    }

    normalized.push({
      athleteId,
      status,
      checkInTime: typeof entry.checkInTime === 'string' ? entry.checkInTime.trim() : '',
    })
  }

  const existingCount = await User.countDocuments({ _id: { $in: [...seenAthleteIds] } })
  if (existingCount !== seenAthleteIds.size) {
    return { error: 'One or more athleteId values do not match existing team members' }
  }

  return { records: normalized }
}

const populateAttendance = (query) =>
  query
    .populate('markedBy', 'name role email')
    .populate('records.athleteId', 'name email role eventCategories yearOfStudy group color initials')

// POST /api/attendance (Captain only)
export const markAttendance = async (req, res, next) => {
  try {
    const normalizedDate = parseNormalizedUtcDate(req.body.date)
    if (!normalizedDate) {
      return res.status(400).json({ message: 'Valid attendance session date is required' })
    }

    const { records, error } = await validateAndNormalizeRecords(req.body.records)
    if (error) {
      return res.status(400).json({ message: error })
    }

    let session = await Attendance.findOne({ date: normalizedDate })
    const isUpdate = Boolean(session)

    if (session) {
      session.markedBy = req.user._id
      session.records = records
      await session.save()
    } else {
      session = await Attendance.create({
        date: normalizedDate,
        markedBy: req.user._id,
        records,
      })
    }

    const populated = await populateAttendance(Attendance.findById(session._id))

    return res.status(isUpdate ? 200 : 201).json({
      message: isUpdate ? 'Attendance session updated' : 'Attendance session recorded',
      attendance: populated,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/attendance (Captain only)
export const getAllAttendance = async (req, res, next) => {
  try {
    const filter = {}
    if (req.query.date) {
      const normalizedDate = parseNormalizedUtcDate(req.query.date)
      if (!normalizedDate) {
        return res.status(400).json({ message: 'Invalid date query parameter' })
      }
      filter.date = normalizedDate
    }

    const sessions = await populateAttendance(Attendance.find(filter).sort({ date: -1 }))

    return res.status(200).json({
      count: sessions.length,
      sessions,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/attendance/my (Authenticated athlete or captain - own records only)
export const getMyAttendance = async (req, res, next) => {
  try {
    const userId = req.user._id
    const sessions = await Attendance.find({ 'records.athleteId': userId })
      .sort({ date: -1 })
      .populate('markedBy', 'name role')

    const records = []
    let presentCount = 0
    let lateCount = 0
    let absentCount = 0

    for (const session of sessions) {
      const myRecord = session.records.find(
        (entry) => entry.athleteId.toString() === userId.toString(),
      )
      if (!myRecord) continue

      if (myRecord.status === 'Present') presentCount += 1
      else if (myRecord.status === 'Late') lateCount += 1
      else if (myRecord.status === 'Absent') absentCount += 1

      records.push({
        id: `${session._id.toString()}-${userId.toString()}`,
        sessionId: session._id,
        date: session.date,
        status: myRecord.status,
        checkInTime: myRecord.checkInTime,
        markedBy: session.markedBy,
      })
    }

    const totalSessions = records.length
    const attendedCount = presentCount + lateCount
    const attendancePercentage = totalSessions
      ? Math.round((attendedCount / totalSessions) * 100)
      : 0

    return res.status(200).json({
      stats: {
        totalSessions,
        presentCount,
        lateCount,
        absentCount,
        attendedCount,
        attendancePercentage,
      },
      records,
    })
  } catch (error) {
    return next(error)
  }
}

// GET /api/attendance/:id (Captain only)
export const getAttendanceById = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid attendance session ID format' })
    }

    const session = await populateAttendance(Attendance.findById(id))
    if (!session) {
      return res.status(404).json({ message: 'Attendance session not found' })
    }

    return res.status(200).json({
      attendance: session,
    })
  } catch (error) {
    return next(error)
  }
}

// PUT /api/attendance/:id (Captain only)
export const updateAttendanceById = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid attendance session ID format' })
    }

    const session = await Attendance.findById(id)
    if (!session) {
      return res.status(404).json({ message: 'Attendance session not found' })
    }

    if (req.body.date !== undefined) {
      const normalizedDate = parseNormalizedUtcDate(req.body.date)
      if (!normalizedDate) {
        return res.status(400).json({ message: 'Invalid attendance session date' })
      }
      session.date = normalizedDate
    }

    if (req.body.records !== undefined) {
      const { records, error } = await validateAndNormalizeRecords(req.body.records)
      if (error) {
        return res.status(400).json({ message: error })
      }
      session.records = records
    }

    session.markedBy = req.user._id
    await session.save()

    const populated = await populateAttendance(Attendance.findById(session._id))

    return res.status(200).json({
      message: 'Attendance session updated',
      attendance: populated,
    })
  } catch (error) {
    return next(error)
  }
}
