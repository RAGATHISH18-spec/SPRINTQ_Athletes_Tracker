import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { getAthleteById, getAthletes, updateAthlete } from '../controllers/athleteController.js'
import { getTeam } from '../controllers/teamController.js'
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

const runAthletesTeamTests = async () => {
  console.log('Running Stage 4 Athlete & Team API tests...')

  const captainId = new mongoose.Types.ObjectId()
  const athleteOneId = new mongoose.Types.ObjectId()
  const athleteTwoId = new mongoose.Types.ObjectId()

  const captain = new User({
    _id: captainId,
    name: 'Jordan Davis',
    email: 'captain@sprintq.app',
    password: 'hashed_password',
    role: 'Captain',
    eventCategories: ['400m'],
    yearOfStudy: '4th year',
    group: 'Senior',
  })

  const athleteOne = new User({
    _id: athleteOneId,
    name: 'Amara Johnson',
    email: 'amara@sprintq.app',
    password: 'hashed_password',
    role: 'Athlete',
    eventCategories: ['100m'],
    yearOfStudy: '2nd year',
    group: 'Senior',
  })

  const athleteTwo = new User({
    _id: athleteTwoId,
    name: 'Sofia Martinez',
    email: 'sofia@sprintq.app',
    password: 'hashed_password',
    role: 'Athlete',
    eventCategories: ['400m'],
    yearOfStudy: '2nd year',
    group: 'U18',
  })

  const roster = [captain, athleteOne, athleteTwo]

  const originalFind = User.find
  const originalFindById = User.findById
  const originalFindOne = User.findOne
  const originalSave = User.prototype.save

  try {
    User.find = () => ({
      sort: async () => roster,
    })

    User.findById = async (id) => roster.find((u) => u._id.toString() === id.toString()) || null
    User.findOne = async () => null
    User.prototype.save = async function () {
      return this
    }

    // 1. GET /api/athletes
    const listRes = createMockRes()
    await getAthletes({ query: {} }, listRes, (err) => {
      throw err
    })
    assert.equal(listRes.statusCode, 200)
    assert.equal(listRes.body.count, 3)

    // 2. GET /api/athletes/:id privacy enforcement
    const forbiddenViewRes = createMockRes()
    await getAthleteById(
      { params: { id: athleteTwoId.toString() }, user: athleteOne },
      forbiddenViewRes,
      (err) => {
        throw err
      },
    )
    assert.equal(forbiddenViewRes.statusCode, 403)

    const selfViewRes = createMockRes()
    await getAthleteById(
      { params: { id: athleteOneId.toString() }, user: athleteOne },
      selfViewRes,
      (err) => {
        throw err
      },
    )
    assert.equal(selfViewRes.statusCode, 200)
    assert.equal(selfViewRes.body.athlete.email, 'amara@sprintq.app')

    const captainViewRes = createMockRes()
    await getAthleteById(
      { params: { id: athleteTwoId.toString() }, user: captain },
      captainViewRes,
      (err) => {
        throw err
      },
    )
    assert.equal(captainViewRes.statusCode, 200)

    // 3. PUT /api/athletes/:id role escalation & ownership checks
    const roleEscalationRes = createMockRes()
    await updateAthlete(
      {
        params: { id: athleteOneId.toString() },
        user: athleteOne,
        body: { role: 'Captain' },
      },
      roleEscalationRes,
      (err) => {
        throw err
      },
    )
    assert.equal(roleEscalationRes.statusCode, 403)

    const selfUpdateRes = createMockRes()
    await updateAthlete(
      {
        params: { id: athleteOneId.toString() },
        user: athleteOne,
        body: { eventCategories: ['100m', '200m'] },
      },
      selfUpdateRes,
      (err) => {
        throw err
      },
    )
    assert.equal(selfUpdateRes.statusCode, 200)
    assert.deepEqual(selfUpdateRes.body.athlete.eventCategories, ['100m', '200m'])

    // 4. GET /api/team shared roster & summary
    const teamRes = createMockRes()
    await getTeam({}, teamRes, (err) => {
      throw err
    })
    assert.equal(teamRes.statusCode, 200)
    assert.equal(teamRes.body.summary.totalMembers, 3)
    assert.equal(teamRes.body.summary.captainsCount, 1)
    assert.equal(teamRes.body.summary.athletesCount, 2)
    assert.equal(teamRes.body.summary.groups.U18, 1)
  } finally {
    User.find = originalFind
    User.findById = originalFindById
    User.findOne = originalFindOne
    User.prototype.save = originalSave
  }

  console.log('All Stage 4 Athlete & Team API tests passed!')
}

runAthletesTeamTests().catch((error) => {
  console.error('Stage 4 Athlete & Team tests failed:', error)
  process.exit(1)
})
