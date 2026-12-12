import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import {
  createTimeTrial,
  getAthleteTimeTrials,
  getMyTimeTrials,
  getTimeTrials,
} from '../controllers/timeTrialController.js'
import { requireCaptain } from '../middleware/authMiddleware.js'
import TimeTrial from '../models/TimeTrial.js'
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

const runTimeTrialTests = async () => {
  console.log('Running Stage 7 Time-Trial API tests...')

  const captainId = new mongoose.Types.ObjectId()
  const athleteId = new mongoose.Types.ObjectId()
  const trialId = new mongoose.Types.ObjectId()

  const captain = { _id: captainId, role: 'Captain' }
  const athlete = {
    _id: athleteId,
    name: 'Amara Johnson',
    email: 'amara@sprintq.app',
    role: 'Athlete',
  }

  const originalUserFindById = User.findById
  const originalCreate = TimeTrial.create
  const originalFindById = TimeTrial.findById
  const originalFind = TimeTrial.find

  try {
    User.findById = (id) => {
      const match = id.toString() === athleteId.toString() ? athlete : null
      return {
        select: async () => match,
        then(resolve) {
          resolve(match)
        },
      }
    }

    // 1. Reject non-positive timing
    const badTimingRes = createMockRes()
    await createTimeTrial(
      {
        user: captain,
        body: {
          athleteId: athleteId.toString(),
          eventCategory: '100m',
          timingInSeconds: -2.5,
          trialDate: '2026-12-09',
        },
      },
      badTimingRes,
      (err) => {
        throw err
      },
    )
    assert.equal(badTimingRes.statusCode, 400)

    // 2. Reject invalid trial date
    const badDateRes = createMockRes()
    await createTimeTrial(
      {
        user: captain,
        body: {
          athleteId: athleteId.toString(),
          eventCategory: '100m',
          timingInSeconds: 11.42,
          trialDate: 'bad-date',
        },
      },
      badDateRes,
      (err) => {
        throw err
      },
    )
    assert.equal(badDateRes.statusCode, 400)

    // 3. Create valid time trial
    const trialOne = new TimeTrial({
      _id: trialId,
      athleteId,
      eventCategory: '100m',
      timingInSeconds: 11.42,
      trialDate: '2026-12-09',
      notes: 'Good drive phase',
      recordedBy: captainId,
    })
    const trialTwo = new TimeTrial({
      _id: new mongoose.Types.ObjectId(),
      athleteId,
      eventCategory: '100m',
      timingInSeconds: 11.6,
      trialDate: '2026-12-02',
      recordedBy: captainId,
    })

    TimeTrial.create = async () => trialOne
    TimeTrial.findById = () => ({
      populate() {
        return this
      },
      then(resolve) {
        resolve(trialOne)
      },
    })

    const createRes = createMockRes()
    await createTimeTrial(
      {
        user: captain,
        body: {
          athleteId: athleteId.toString(),
          eventCategory: '100m',
          timingInSeconds: 11.42,
          trialDate: '2026-12-09',
          notes: 'Good drive phase',
        },
      },
      createRes,
      (err) => {
        throw err
      },
    )
    assert.equal(createRes.statusCode, 201)
    assert.equal(createRes.body.timeTrial.timingInSeconds, 11.42)

    // 4. GET /api/timetrials (team) & GET /api/timetrials/my (personal + PB)
    TimeTrial.find = () => ({
      sort() {
        return this
      },
      populate() {
        return this
      },
      then(resolve) {
        resolve([trialOne, trialTwo])
      },
    })

    const teamRes = createMockRes()
    await getTimeTrials({ user: athlete, query: {} }, teamRes, (err) => {
      throw err
    })
    assert.equal(teamRes.statusCode, 200)
    assert.equal(teamRes.body.count, 2)

    const myRes = createMockRes()
    await getMyTimeTrials({ user: athlete }, myRes, (err) => {
      throw err
    })
    assert.equal(myRes.statusCode, 200)
    assert.equal(myRes.body.personalBests['100m'], 11.42)

    // 5. GET /api/timetrials/athlete/:athleteId
    const athleteRes = createMockRes()
    await getAthleteTimeTrials(
      { params: { athleteId: athleteId.toString() } },
      athleteRes,
      (err) => {
        throw err
      },
    )
    assert.equal(athleteRes.statusCode, 200)
    assert.equal(athleteRes.body.count, 2)

    // 6. Captain-only guard blocks Athlete from POST /api/timetrials
    const forbiddenRes = createMockRes()
    let allowed = false
    requireCaptain({ user: athlete }, forbiddenRes, () => {
      allowed = true
    })
    assert.equal(allowed, false)
    assert.equal(forbiddenRes.statusCode, 403)
  } finally {
    User.findById = originalUserFindById
    TimeTrial.create = originalCreate
    TimeTrial.findById = originalFindById
    TimeTrial.find = originalFind
  }

  console.log('All Stage 7 Time-Trial API tests passed!')
}

runTimeTrialTests().catch((error) => {
  console.error('Stage 7 Time-Trial tests failed:', error)
  process.exit(1)
})
