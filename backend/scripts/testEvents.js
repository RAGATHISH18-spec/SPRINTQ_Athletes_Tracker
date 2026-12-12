import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent,
} from '../controllers/eventController.js'
import { requireCaptain } from '../middleware/authMiddleware.js'
import UpcomingEvent from '../models/UpcomingEvent.js'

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

const runEventTests = async () => {
  console.log('Running Stage 8 Upcoming-Event API tests...')

  const captainId = new mongoose.Types.ObjectId()
  const athleteId = new mongoose.Types.ObjectId()
  const eventId = new mongoose.Types.ObjectId()

  const captain = { _id: captainId, role: 'Captain' }
  const athlete = { _id: athleteId, role: 'Athlete' }

  const originalCreate = UpcomingEvent.create
  const originalFind = UpcomingEvent.find
  const originalFindById = UpcomingEvent.findById
  const originalFindByIdAndDelete = UpcomingEvent.findByIdAndDelete

  try {
    // 1. Reject invalid category and invalid date
    const badCatRes = createMockRes()
    await createEvent(
      {
        user: captain,
        body: {
          eventName: 'Spring Meet',
          eventCategory: 'Social',
          date: '2026-12-20',
          location: 'Track',
          description: 'Fun run',
        },
      },
      badCatRes,
      (err) => {
        throw err
      },
    )
    assert.equal(badCatRes.statusCode, 400)

    const badDateRes = createMockRes()
    await createEvent(
      {
        user: captain,
        body: {
          eventName: 'Spring Meet',
          eventCategory: 'Competition',
          date: 'not-a-date',
          location: 'Track',
          description: 'Season opener',
        },
      },
      badDateRes,
      (err) => {
        throw err
      },
    )
    assert.equal(badDateRes.statusCode, 400)

    // 2. Create upcoming event
    const eventDoc = new UpcomingEvent({
      _id: eventId,
      eventName: 'Winter Open Meet',
      eventCategory: 'Competition',
      date: '2026-12-20',
      time: '09:00',
      location: 'Riverside Track',
      description: 'Season opener',
      createdBy: captainId,
    })
    eventDoc.save = async () => eventDoc

    UpcomingEvent.create = async () => eventDoc
    UpcomingEvent.findById = () => ({
      populate() {
        return this
      },
      then(resolve) {
        resolve(eventDoc)
      },
    })

    const createRes = createMockRes()
    await createEvent(
      {
        user: captain,
        body: {
          eventName: 'Winter Open Meet',
          eventCategory: 'Competition',
          date: '2026-12-20',
          location: 'Riverside Track',
          description: 'Season opener',
        },
      },
      createRes,
      (err) => {
        throw err
      },
    )
    assert.equal(createRes.statusCode, 201)
    assert.equal(createRes.body.event.eventName, 'Winter Open Meet')

    // 3. List and view events (Athlete allowed)
    UpcomingEvent.find = () => ({
      sort() {
        return this
      },
      populate() {
        return this
      },
      then(resolve) {
        resolve([eventDoc])
      },
    })

    const listRes = createMockRes()
    await getEvents({ query: {} }, listRes, (err) => {
      throw err
    })
    assert.equal(listRes.statusCode, 200)
    assert.equal(listRes.body.count, 1)

    const viewRes = createMockRes()
    await getEventById({ params: { id: eventId.toString() } }, viewRes, (err) => {
      throw err
    })
    assert.equal(viewRes.statusCode, 200)

    // 4. Update & delete event (Captain)
    UpcomingEvent.findById = () => ({
      ...eventDoc,
      save: eventDoc.save,
      populate() {
        return this
      },
      then(resolve) {
        resolve(eventDoc)
      },
    })

    const updateRes = createMockRes()
    await updateEvent(
      {
        params: { id: eventId.toString() },
        body: { location: 'Northside Stadium' },
      },
      updateRes,
      (err) => {
        throw err
      },
    )
    assert.equal(updateRes.statusCode, 200)

    UpcomingEvent.findByIdAndDelete = async () => eventDoc
    const deleteRes = createMockRes()
    await deleteEvent({ params: { id: eventId.toString() } }, deleteRes, (err) => {
      throw err
    })
    assert.equal(deleteRes.statusCode, 200)

    // 5. Captain-only guard blocks Athlete
    const forbiddenRes = createMockRes()
    let allowed = false
    requireCaptain({ user: athlete }, forbiddenRes, () => {
      allowed = true
    })
    assert.equal(allowed, false)
    assert.equal(forbiddenRes.statusCode, 403)
  } finally {
    UpcomingEvent.create = originalCreate
    UpcomingEvent.find = originalFind
    UpcomingEvent.findById = originalFindById
    UpcomingEvent.findByIdAndDelete = originalFindByIdAndDelete
  }

  console.log('All Stage 8 Upcoming-Event API tests passed!')
}

runEventTests().catch((error) => {
  console.error('Stage 8 Event tests failed:', error)
  process.exit(1)
})
