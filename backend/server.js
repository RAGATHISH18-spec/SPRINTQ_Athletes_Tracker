import dotenv from 'dotenv'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import athleteRoutes from './routes/athleteRoutes.js'
import attendanceRoutes from './routes/attendanceRoutes.js'
import authRoutes from './routes/authRoutes.js'
import eventRoutes from './routes/eventRoutes.js'
import teamRoutes from './routes/teamRoutes.js'
import timeTrialRoutes from './routes/timeTrialRoutes.js'
import workoutRoutes from './routes/workoutRoutes.js'

dotenv.config({ path: new URL('./.env', import.meta.url) })

const app = express()

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173'

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  }),
)
app.use(express.json())

// Health check route to verify Express and MongoDB Atlas status
app.get('/api/health', (_req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }

  res.status(200).json({
    status: 'ok',
    service: 'SprintQ API',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/athletes', athleteRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/team', teamRoutes)
app.use('/api/timetrials', timeTrialRoutes)
app.use('/api/workouts', workoutRoutes)

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// Centralized error handler
app.use((err, _req, res, _next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal server error'

  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join('. ')
  } else if (err.name === 'CastError') {
    statusCode = 400
    message = `Invalid ${err.path}: ${err.value}`
  } else if (err.code === 11000) {
    statusCode = 409
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'record'
    message = `Duplicate value for ${duplicateField}`
  }

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
})

const PORT = Number(process.env.PORT) || 5000

const startServer = async () => {
  await connectDB()
  app.listen(PORT, () => {
    console.log(`SprintQ backend server running on http://localhost:${PORT}`)
  })
}

startServer()
