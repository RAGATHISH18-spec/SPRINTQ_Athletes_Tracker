import assert from 'node:assert/strict'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import Attendance from '../models/Attendance.js'
import TimeTrial from '../models/TimeTrial.js'
import UpcomingEvent from '../models/UpcomingEvent.js'
import User from '../models/User.js'
import Workout from '../models/Workout.js'

dotenv.config({ path: new URL('../.env', import.meta.url) })

const expectValidationFailure = async (doc, expectedSubstring, label) => {
  try {
    await doc.validate()
    assert.fail(`Expected validation failure for ${label}, but validation passed`)
  } catch (error) {
    assert.equal(error.name, 'ValidationError', `${label}: expected ValidationError`)
    if (expectedSubstring) {
      assert.ok(
        error.message.toLowerCase().includes(expectedSubstring.toLowerCase()),
        `${label}: expected "${expectedSubstring}" in "${error.message}"`,
      )
    }
  }
}

const runSchemaValidationTests = async () => {
  console.log('Running Stage 2 Mongoose schema & validation tests...')

  const captainId = new mongoose.Types.ObjectId()
  const athleteId = new mongoose.Types.ObjectId()

  // 1. User model
  const validCaptain = new User({
    _id: captainId,
    name: 'Jordan Davis',
    email: 'JORDAN@SPRINTQ.APP',
    password: 'hashed_password_placeholder',
    role: 'Captain',
    eventCategories: ['400m'],
    yearOfStudy: '4th year',
  })
  await validCaptain.validate()
  assert.equal(validCaptain.email, 'jordan@sprintq.app')
  assert.equal(validCaptain.initials, 'JD')

  const defaultRoleUser = new User({
    _id: athleteId,
    name: 'Amara Johnson',
    email: 'amara@sprintq.app',
    password: 'hashed_password_placeholder',
    eventCategories: ['100m'],
    yearOfStudy: '2nd year',
  })
  await defaultRoleUser.validate()
  assert.equal(defaultRoleUser.role, 'Athlete')

  await expectValidationFailure(
    new User({
      name: 'Invalid Role User',
      email: 'coach@sprintq.app',
      password: 'hashed_password_placeholder',
      role: 'Coach',
      yearOfStudy: '4th year',
    }),
    'Captain or Athlete',
    'User rejects Coach role',
  )

  await expectValidationFailure(
    new User({
      name: 'Bad Email',
      email: 'not-an-email',
      password: 'hashed_password_placeholder',
      yearOfStudy: '1st year',
    }),
    'valid email',
    'User rejects invalid email',
  )

  // 2. Attendance model
  const validAttendance = new Attendance({
    date: '2026-12-12T15:30:00Z',
    markedBy: captainId,
    records: [
      { athleteId: captainId, status: 'Present', checkInTime: '08:42 AM' },
      { athleteId: athleteId, status: 'Late', checkInTime: '09:05 AM' },
    ],
  })
  await validAttendance.validate()
  assert.equal(validAttendance.date.toISOString(), '2026-12-12T00:00:00.000Z')

  await expectValidationFailure(
    new Attendance({
      date: '2026-12-12',
      markedBy: captainId,
      records: [
        { athleteId, status: 'Present' },
        { athleteId, status: 'Absent' },
      ],
    }),
    'duplicate athletes',
    'Attendance rejects duplicate athlete in same session',
  )

  await expectValidationFailure(
    new Attendance({
      date: '2026-12-12',
      markedBy: captainId,
      records: [{ athleteId, status: 'Excused' }],
    }),
    'Present, Absent, or Late',
    'Attendance rejects invalid status',
  )

  // 3. Workout model
  const validWorkout = new Workout({
    title: 'Acceleration & starts',
    description: 'Block starts and 30m drive phase reps.',
    eventCategory: '100m',
    date: '2026-12-12',
    createdBy: captainId,
    targetAthletes: [athleteId],
    instructions: '3 x block start, 4 x 30m acceleration, 4 min recovery.',
  })
  await validWorkout.validate()

  await expectValidationFailure(
    new Workout({
      title: 'Missing instructions',
      description: 'Test',
      eventCategory: '100m',
      date: '2026-12-12',
      createdBy: captainId,
    }),
    'instructions',
    'Workout requires instructions',
  )

  // 4. TimeTrial model
  const validTrial = new TimeTrial({
    athleteId,
    eventCategory: '100m',
    timingInSeconds: 11.42,
    trialDate: '2026-12-09',
    notes: 'Tailwind +0.4 m/s',
    recordedBy: captainId,
  })
  await validTrial.validate()
  assert.equal(validTrial.week, 50)

  await expectValidationFailure(
    new TimeTrial({
      athleteId,
      eventCategory: '100m',
      timingInSeconds: 0,
      trialDate: '2026-12-09',
      recordedBy: captainId,
    }),
    'greater than 0',
    'TimeTrial rejects zero timing',
  )

  // 5. UpcomingEvent model
  const validEvent = new UpcomingEvent({
    eventName: 'Winter Open Meet',
    eventCategory: 'Competition',
    date: '2026-12-14',
    location: 'Riverside Athletics Track',
    description: 'Season opener and final tune-up.',
    createdBy: captainId,
  })
  await validEvent.validate()

  await expectValidationFailure(
    new UpcomingEvent({
      eventName: 'Invalid Category Event',
      eventCategory: 'Party',
      date: '2026-12-14',
      location: 'Track',
      description: 'Test',
      createdBy: captainId,
    }),
    'Event category must be',
    'UpcomingEvent rejects invalid category',
  )

  console.log('All offline Mongoose schema & validation tests passed!')
}

const runLiveAtlasTests = async () => {
  console.log('Running live MongoDB Atlas CRUD & index tests...')
  await connectDB()

  const runId = Date.now()
  const createdIds = {
    users: [],
    attendances: [],
    workouts: [],
    trials: [],
    events: [],
  }

  try {
    await Promise.all([
      User.syncIndexes(),
      Attendance.syncIndexes(),
      Workout.syncIndexes(),
      TimeTrial.syncIndexes(),
      UpcomingEvent.syncIndexes(),
    ])

    const captain = await User.create({
      name: 'Test Captain',
      email: `test.captain.${runId}@sprintq.local`,
      password: 'hashed_test_password',
      role: 'Captain',
      eventCategories: ['400m'],
      yearOfStudy: '4th year',
    })
    createdIds.users.push(captain._id)

    const athlete = await User.create({
      name: 'Test Athlete',
      email: `test.athlete.${runId}@sprintq.local`,
      password: 'hashed_test_password',
      role: 'Athlete',
      eventCategories: ['100m'],
      yearOfStudy: '2nd year',
    })
    createdIds.users.push(athlete._id)

    // Verify unique email index enforcement
    let duplicateEmailFailed = false
    try {
      await User.create({
        name: 'Duplicate Email',
        email: `test.athlete.${runId}@sprintq.local`,
        password: 'hashed_test_password',
        yearOfStudy: '1st year',
      })
    } catch (err) {
      if (err.code === 11000) duplicateEmailFailed = true
    }
    assert.ok(duplicateEmailFailed, 'Expected MongoDB unique email index to reject duplicate email')

    const attendance = await Attendance.create({
      date: '2099-01-15',
      markedBy: captain._id,
      records: [{ athleteId: athlete._id, status: 'Present', checkInTime: '08:45 AM' }],
    })
    createdIds.attendances.push(attendance._id)

    const workout = await Workout.create({
      title: 'Test Sprint Session',
      description: 'Stage 2 verification workout',
      eventCategory: '100m',
      date: '2099-01-16',
      createdBy: captain._id,
      targetAthletes: [athlete._id],
      instructions: '4 x 60m at 90%',
    })
    createdIds.workouts.push(workout._id)

    const trial = await TimeTrial.create({
      athleteId: athlete._id,
      eventCategory: '100m',
      timingInSeconds: 11.45,
      trialDate: '2099-01-16',
      recordedBy: captain._id,
    })
    createdIds.trials.push(trial._id)

    const event = await UpcomingEvent.create({
      eventName: 'Stage 2 Verification Meet',
      eventCategory: 'Competition',
      date: '2099-01-20',
      location: 'Main Stadium',
      description: 'Temporary test event',
      createdBy: captain._id,
    })
    createdIds.events.push(event._id)

    const populatedTrial = await TimeTrial.findById(trial._id)
      .populate('athleteId', 'name role')
      .populate('recordedBy', 'name role')

    assert.equal(populatedTrial.athleteId.name, 'Test Athlete')
    assert.equal(populatedTrial.recordedBy.role, 'Captain')

    console.log('All live MongoDB Atlas CRUD, index, and reference tests passed!')
  } finally {
    await Promise.all([
      TimeTrial.deleteMany({ _id: { $in: createdIds.trials } }),
      UpcomingEvent.deleteMany({ _id: { $in: createdIds.events } }),
      Workout.deleteMany({ _id: { $in: createdIds.workouts } }),
      Attendance.deleteMany({ _id: { $in: createdIds.attendances } }),
      User.deleteMany({ _id: { $in: createdIds.users } }),
    ])
    await mongoose.disconnect()
  }
}

const main = async () => {
  await runSchemaValidationTests()
  if (process.argv.includes('--live')) {
    await runLiveAtlasTests()
  }
}

main().catch((error) => {
  console.error('Stage 2 model tests failed:', error)
  process.exit(1)
})
