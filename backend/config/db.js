import mongoose from 'mongoose'

const hasDatabaseInUri = (mongoUri) => {
  try {
    const normalized = mongoUri
      .replace(/^mongodb\+srv:\/\//, 'https://')
      .replace(/^mongodb:\/\//, 'http://')
    const pathname = new URL(normalized).pathname
    return Boolean(pathname && pathname !== '/')
  } catch {
    return false
  }
}

/**
 * Connect to MongoDB Atlas using the connection string in process.env.MONGODB_URI.
 * Defaults to the `sprintq` database when the URI omits a database path.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI

  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
    console.error(
      'MongoDB connection error: Set a valid MONGODB_URI in backend/.env before starting the server.',
    )
    process.exit(1)
  }

  try {
    const options = hasDatabaseInUri(mongoUri)
      ? {}
      : { dbName: process.env.MONGODB_DB_NAME || 'sprintq' }

    const conn = await mongoose.connect(mongoUri, options)
    console.log(`MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`)
  } catch (error) {
    console.error(`MongoDB Atlas connection failed: ${error.message}`)
    process.exit(1)
  }
}

export default connectDB
