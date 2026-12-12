import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import User from '../models/User.js'

dotenv.config({ path: new URL('../.env', import.meta.url) })

/**
 * Trusted setup script for creating or promoting a Captain account.
 * Usage:
 *   node scripts/seedCaptain.js <email> <password> [name] [eventCategory]
 * Or via environment variables: CAPTAIN_EMAIL, CAPTAIN_PASSWORD, CAPTAIN_NAME, CAPTAIN_EVENT
 */
const seedCaptain = async () => {
  const email = (process.argv[2] || process.env.CAPTAIN_EMAIL || '').trim().toLowerCase()
  const password = process.argv[3] || process.env.CAPTAIN_PASSWORD || ''
  const name = (process.argv[4] || process.env.CAPTAIN_NAME || 'Team Captain').trim()
  const eventCategory = (process.argv[5] || process.env.CAPTAIN_EVENT || '400m').trim()

  if (!email) {
    console.error('Usage: node scripts/seedCaptain.js <email> <password> [name] [eventCategory]')
    process.exit(1)
  }

  await connectDB()

  try {
    const existing = await User.findOne({ email })
    if (existing) {
      existing.role = 'Captain'
      existing.yearOfStudy = '4th year'
      if (password) existing.password = password
      await existing.save()
      console.log(`Promoted existing user ${existing.email} to Captain.`)
    } else {
      if (!password || password.length < 8) {
        console.error('Password (at least 8 characters) is required when creating a new Captain.')
        process.exit(1)
      }
      const captain = await User.create({
        name,
        email,
        password,
        role: 'Captain',
        eventCategories: [eventCategory],
        yearOfStudy: '4th year',
        group: 'Senior',
        color: 'peach',
      })
      console.log(`Created Captain account for ${captain.email}.`)
    }
  } finally {
    await mongoose.disconnect()
  }
}

seedCaptain().catch((error) => {
  console.error('Failed to seed Captain:', error.message)
  process.exit(1)
})
