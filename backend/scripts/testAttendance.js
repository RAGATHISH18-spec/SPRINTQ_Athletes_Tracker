import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { getMyAttendance, markAttendance } from '../controllers/attendanceController.js'
import { requireCaptain } from '../middleware/authMiddleware.js'
import Attendance from '../models/Attendance.js'
import User from '../models/User.js'

const createMockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code
    return this
  },
  json(payload) {
    this.body = payload
    return this
  },
})

const runAttendanceTests = async () => {
  console.log('Running Stage 5 Attendance API tests...')

  const captainId = new mongoose.Types.ObjectId()
  const athleteOneId = new mongoose.Types.ObjectId()
  const athleteTwoId = new mongoose.Types.ObjectId()

  const captain = { _id: captainId, name: 'Jordan Davis', role: 'Captain' }
  const athleteOne = { _id: athleteOneId, name: 'Amara Johnson', role: 'Athlete' }

  const originalCountDocuments = User.countDocuments
  const originalFindOne = Attendance.findOne
  const originalCreate = Attendance.create
  const originalFindById = Attendance.findById
  const originalFind = Attendance.find

  try {
    User.countDocuments = async () => 2

    // 1. Reject duplicate athlete in same session
    const dupRes = createMockRes()
    await markAttendance(
      {
        user: captain,
        body: {
          date: '2026-12-12',
          records: [
            { athleteId: athleteOneId.toString(), status: 'Present' },
            { athleteId: athleteOneId.toString(), status: 'Late' },
          ],
        },
      },
      dupRes,
      (err) => {
        throw err
      },
    )
    assert.equal(dupRes.statusCode, 400)
    assert.ok(dupRes.body.message.toLowerCase().includes('duplicate'))

    // 2. Reject invalid attendance status
    const badStatusRes = createMockRes()
    await markAttendance(
      {
        user: captain,
        body: {
          date: '2026-12-12',
          records: [{ athleteId: athleteOneId.toString(), status: 'Excused' }],
        },
      },
      badStatusRes,
      (err) => {
        throw err
      },
    )
    assert.equal(badStatusRes.statusCode, 400)

    // 3. Create new attendance session
    const sessionId = new mongoose.Types.ObjectId()
    const createdSession = new Attendance({
      _id: sessionId,
      date: '2026-12-12',
      markedBy: captainId,
      records: [
        { athleteId: athleteOneId, status: 'Present', checkInTime: '08:45 AM' },
        { athleteId: athleteTwoId, status: 'Absent', checkInTime: '—' },
      ],
    })

    Attendance.findOne = async () => null
    Attendance.create = async () => createdSession
    Attendance.findById = () => ({
      populate() {
        return this
      },
      then(resolve) {
        resolve(createdSession)
      },
    })

    const createRes = createMockRes()
    await markAttendance(
      {
        user: captain,
        body: {
          date: '2026-12-12',
          records: [
            { athleteId: athleteOneId.toString(), status: 'Present', checkInTime: '08:45 AM' },
            { athleteId: athleteTwoId.toString(), status: 'Absent', checkInTime: '—' },
          ],
        },
      },
      createRes,
      (err) => {
        throw err
      },
    )
    assert.equal(createRes.statusCode, 201)

    // 4. GET /api/attendance/my calculates personal percentage accurately
    const sessionsForAthlete = [
      {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2026-12-12T00:00:00Z'),
        markedBy: captain,
        records: [
          { athleteId: athleteOneId, status: 'Present', checkInTime: '08:45 AM' },
          { athleteId: athleteTwoId, status: 'Absent', checkInTime: '—' },
        ],
      },
      {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2026-12-11T00:00:00Z'),
        markedBy: captain,
        records: [{ athleteId: athleteOneId, status: 'Late', checkInTime: '09:05 AM' }],
      },
      {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2026-12-10T00:00:00Z'),
        markedBy: captain,
        records: [{ athleteId: athleteOneId, status: 'Absent', checkInTime: '—' }],
      },
    ]

    Attendance.find = () => ({
      sort() {
        return this
      },
      populate: async () => sessionsForAthlete,
    })

    const myRes = createMockRes()
    await getMyAttendance({ user: athleteOne }, myRes, (err) => {
      throw err
    })
    assert.equal(myRes.statusCode, 200)
    assert.equal(myRes.body.stats.totalSessions, 3)
    assert.equal(myRes.body.stats.presentCount, 1)
    assert.equal(myRes.body.stats.lateCount, 1)
    assert.equal(myRes.body.stats.absentCount, 1)
    assert.equal(myRes.body.stats.attendancePercentage, 67)
    assert.equal(myRes.body.records.length, 3)

    // 5. Captain-only middleware blocks Athlete
    const forbiddenRes = createMockRes()
    let allowed = false
    requireCaptain({ user: athleteOne }, forbiddenRes, () => {
      allowed = true
    })
    assert.equal(allowed, false)
    assert.equal(forbiddenRes.statusCode, 403)
  } finally {
    User.countDocuments = originalCountDocuments
    Attendance.findOne = originalFindOne
    Attendance.create = originalCreate
    Attendance.findById = originalFindById
    Attendance.find = originalFind
  }

  console.log('All Stage 5 Attendance API tests passed!')
}

runAttendanceTests().catch((error) => {
  console.error('Stage 5 Attendance tests failed:', error)
  process.exit(1)
})
