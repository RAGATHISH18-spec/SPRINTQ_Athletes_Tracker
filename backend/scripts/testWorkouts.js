import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import {
  createWorkout,
  deleteWorkout,
  getWorkoutById,
  getWorkouts,
  updateWorkout,
} from '../controllers/workoutController.js'
import { requireCaptain } from '../middleware/authMiddleware.js'
import User from '../models/User.js'
import Workout from '../models/Workout.js'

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

const runWorkoutTests = async () => {
  console.log('Running Stage 6 Workout API tests...')

  const captainId = new mongoose.Types.ObjectId()
  const athleteId = new mongoose.Types.ObjectId()
  const workoutId = new mongoose.Types.ObjectId()

  const captain = { _id: captainId, role: 'Captain' }
  const athlete = { _id: athleteId, role: 'Athlete' }

  const originalCountDocuments = User.countDocuments
  const originalCreate = Workout.create
  const originalFind = Workout.find
  const originalFindById = Workout.findById
  const originalFindByIdAndDelete = Workout.findByIdAndDelete

  try {
    User.countDocuments = async () => 1

    // 1. Reject invalid date on createWorkout
    const badDateRes = createMockRes()
    await createWorkout(
      {
        user: captain,
        body: {
          title: 'Sprint Intervals',
          description: 'Max velocity',
          eventCategory: '100m',
          date: 'not-a-date',
          instructions: '4 x 40m',
        },
      },
      badDateRes,
      (err) => {
        throw err
      },
    )
    assert.equal(badDateRes.statusCode, 400)

    // 2. Create workout
    const workoutDoc = new Workout({
      _id: workoutId,
      title: 'Sprint Intervals',
      description: 'Max velocity',
      eventCategory: '100m',
      date: '2026-12-12',
      createdBy: captainId,
      targetAthletes: [athleteId],
      instructions: '4 x 40m with 4 min recovery',
      published: true,
    })
    workoutDoc.save = async () => workoutDoc

    Workout.create = async () => workoutDoc
    Workout.findById = () => ({
      populate() {
        return this
      },
      then(resolve) {
        resolve(workoutDoc)
      },
    })

    const createRes = createMockRes()
    await createWorkout(
      {
        user: captain,
        body: {
          title: 'Sprint Intervals',
          description: 'Max velocity',
          eventCategory: '100m',
          date: '2026-12-12',
          targetAthletes: [athleteId.toString()],
          instructions: '4 x 40m with 4 min recovery',
        },
      },
      createRes,
      (err) => {
        throw err
      },
    )
    assert.equal(createRes.statusCode, 201)
    assert.equal(createRes.body.workout.title, 'Sprint Intervals')

    // 3. Athlete query enforces published: true filter
    let capturedFilter = null
    Workout.find = (filter) => {
      capturedFilter = filter
      return {
        sort() {
          return this
        },
        populate() {
          return this
        },
        then(resolve) {
          resolve([workoutDoc])
        },
      }
    }

    const athleteListRes = createMockRes()
    await getWorkouts({ user: athlete, query: {} }, athleteListRes, (err) => {
      throw err
    })
    assert.equal(athleteListRes.statusCode, 200)
    assert.equal(capturedFilter.published, true)

    // 4. Athlete cannot view unpublished workout by ID
    const draftWorkout = new Workout({
      _id: new mongoose.Types.ObjectId(),
      title: 'Draft Plan',
      description: 'Unpublished',
      eventCategory: '400m',
      date: '2026-12-13',
      createdBy: captainId,
      instructions: 'TBD',
      published: false,
    })
    Workout.findById = () => ({
      populate() {
        return this
      },
      then(resolve) {
        resolve(draftWorkout)
      },
    })

    const forbiddenDraftRes = createMockRes()
    await getWorkoutById(
      { params: { id: draftWorkout._id.toString() }, user: athlete },
      forbiddenDraftRes,
      (err) => {
        throw err
      },
    )
    assert.equal(forbiddenDraftRes.statusCode, 403)

    // 5. Update and delete workout (Captain)
    Workout.findById = (id) => {
      if (id.toString() === workoutId.toString()) {
        return {
          ...workoutDoc,
          save: workoutDoc.save,
          populate() {
            return this
          },
          then(resolve) {
            resolve(workoutDoc)
          },
        }
      }
      return null
    }
    const updateRes = createMockRes()
    await updateWorkout(
      {
        params: { id: workoutId.toString() },
        user: captain,
        body: { title: 'Updated Sprint Intervals', published: true },
      },
      updateRes,
      (err) => {
        throw err
      },
    )
    assert.equal(updateRes.statusCode, 200)

    Workout.findByIdAndDelete = async () => workoutDoc
    const deleteRes = createMockRes()
    await deleteWorkout(
      { params: { id: workoutId.toString() }, user: captain },
      deleteRes,
      (err) => {
        throw err
      },
    )
    assert.equal(deleteRes.statusCode, 200)

    // 6. Captain-only middleware blocks Athlete
    const forbiddenRes = createMockRes()
    let allowed = false
    requireCaptain({ user: athlete }, forbiddenRes, () => {
      allowed = true
    })
    assert.equal(allowed, false)
    assert.equal(forbiddenRes.statusCode, 403)
  } finally {
    User.countDocuments = originalCountDocuments
    Workout.create = originalCreate
    Workout.find = originalFind
    Workout.findById = originalFindById
    Workout.findByIdAndDelete = originalFindByIdAndDelete
  }

  console.log('All Stage 6 Workout API tests passed!')
}

runWorkoutTests().catch((error) => {
  console.error('Stage 6 Workout tests failed:', error)
  process.exit(1)
})
