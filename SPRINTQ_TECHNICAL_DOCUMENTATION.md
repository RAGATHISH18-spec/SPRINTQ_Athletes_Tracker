# SprintQ – Technical Project Documentation

## 1. Project Overview

**SprintQ** is a full-stack **MERN** (MongoDB Atlas, Express.js, React.js, Node.js) athletics team management application. It enables track-and-field squads to manage rosters, session attendance, training workouts, weekly time-trial performance results, and upcoming events under strict role-based access control.

### Key Architectural Principles
- **Separation of Concerns**: Independent Vite/React frontend (`sprintq/`) and Express/Mongoose REST API (`backend/`).
- **Two-Role Security Model**: Only `Captain` and `Athlete` roles exist (no `Coach` role).
- **Zero Client-Side Role Trust**: Public registration always assigns `Athlete`; `Captain` permissions are granted only via an authorized Captain or trusted CLI setup (`backend/scripts/seedCaptain.js`).
- **Normalized MongoDB References**: Related collections (`Attendance`, `Workout`, `TimeTrial`, `UpcomingEvent`) store `ObjectId` references to `User` and use Mongoose `.populate()` instead of duplicating user data.
- **Accurate Performance Tracking**: Time-trial results are stored numerically (`timingInSeconds`) so deltas and personal bests can be computed reliably.

---

## 2. Technology Stack

### Frontend (`sprintq/`)
- **React 19** + **Vite 8**
- **React Router DOM 7** (client-side routing & protected routes)
- **Tailwind CSS v4** + custom CSS styling (`src/App.css`)
- **Axios** (HTTP client with JWT interceptors)
- **Lucide React** (icons)

### Backend (`backend/`)
- **Node.js** (`v24.14.1`, ESM `"type": "module"`)
- **Express.js** (REST API & centralized error handling)
- **MongoDB Atlas** + **Mongoose 8** (ODM schemas, validation, indexes)
- **jsonwebtoken** (stateless Bearer JWT authentication)
- **bcryptjs** (salted password hashing)
- **dotenv** & **cors** (environment configuration and cross-origin access)

---

## 3. System Architecture & Request Flow

```text
+-----------------------------------+
|   React + Vite Frontend (:5173)   |
|  AuthContext / AppDataContext     |
|  src/services/api.js (Axios)      |
+-----------------+-----------------+
                  | HTTP + Authorization: Bearer <JWT>
                  v
+-----------------------------------+
|     Express REST API (:5000)      |
|  CORS -> express.json() -> Routes |
|  protect() & requireCaptain()     |
+-----------------+-----------------+
                  | Mongoose ODM
                  v
+-----------------------------------+
|  MongoDB Atlas (sprintq database) |
|  users, attendances, workouts,    |
|  timetrials, upcomingevents       |
+-----------------------------------+
```

### Directory Structure

```text
SPRINTQ_Athletes_Tracker/
├── sprintq/                        # React + Vite frontend
│   ├── .env                        # VITE_API_URL=http://localhost:5000/api
│   └── src/
│       ├── services/api.js         # Axios instance, interceptors & API modules
│       ├── utils/mappers.js        # Backend-to-UI normalization & delta helpers
│       ├── context/
│       │   ├── AuthContext.jsx     # JWT session state & login/register/logout
│       │   └── AppDataContext.jsx  # Live MongoDB data loading & CRUD actions
│       ├── components/             # ProtectedRoute, tables, cards, modals
│       └── pages/                  # Login, Register, Dashboard, Attendance, Workouts, TimeTrials, Events, Team, Profile
└── backend/                        # Express + Mongoose backend
    ├── config/db.js                # MongoDB Atlas connection helper
    ├── models/                     # User, Attendance, Workout, TimeTrial, UpcomingEvent
    ├── middleware/authMiddleware.js# JWT verification & role authorization
    ├── controllers/                # Business logic for auth, athletes, team, attendance, workouts, timetrials, events
    ├── routes/                     # Express route definitions
    ├── utils/                      # JWT helpers & user sanitization
    ├── scripts/                    # Trusted seedCaptain.js & stage verification tests
    ├── .env                        # PORT, CLIENT_URL, MONGODB_URI, JWT_SECRET
    └── server.js                   # Express app bootstrap & error middleware
```

---

## 4. Backend Connection & Server Bootstrap

### Database Connection (`backend/config/db.js`)
Before starting Express, `connectDB()` validates `process.env.MONGODB_URI` and connects via Mongoose. If the Atlas URI omits a database path (ending in `/`), it explicitly targets the `sprintq` database so records do not fall back to `test`.

```javascript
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
```

### Express Server Entry Point (`backend/server.js`)
`server.js` loads `backend/.env`, restricts CORS to `CLIENT_URL` (`http://localhost:5173`), mounts all API routers, maps Mongoose errors (`ValidationError`, `CastError`, duplicate key `11000`) into safe HTTP status codes, and waits for `connectDB()` before calling `app.listen()`.

```javascript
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

app.use(cors({ origin: allowedOrigin, credentials: true }))
app.use(express.json())

app.get('/api/health', (_req, res) => {
  const dbStates = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' }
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

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
})

app.use((err, _req, res, _next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal server error'

  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors).map((item) => item.message).join('. ')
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
```

---

## 5. Authentication & Role-Based Authorization

### Password Hashing (`backend/models/User.js`)
Passwords have `select: false`, are salted and hashed with `bcryptjs` (`genSalt(10)`) in a `pre('save')` hook, and are stripped in `toJSON` / `toObject` transforms so hashes never reach API responses.

```javascript
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

userSchema.methods.matchPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}
```

### JWT & Role Middleware (`backend/middleware/authMiddleware.js`)
Every protected route validates the `Authorization: Bearer <token>` header, fetches the user without password, and checks role permissions with `authorize(...allowedRoles)` / `requireCaptain`.

```javascript
import User from '../models/User.js'
import { verifyToken } from '../utils/token.js'

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized: missing authentication token' })
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    return res.status(401).json({ message: 'Not authorized: empty authentication token' })
  }

  try {
    const decoded = verifyToken(token)
    const user = await User.findById(decoded.id).select('-password')
    if (!user) {
      return res.status(401).json({ message: 'Not authorized: user account not found' })
    }
    req.user = user
    return next()
  } catch (error) {
    if (error.message.includes('JWT_SECRET')) return next(error)
    return res.status(401).json({ message: 'Not authorized: invalid or expired token' })
  }
}

export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized: authentication required' })
  }
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: 'Forbidden: you do not have permission to perform this action',
    })
  }
  return next()
}

export const requireCaptain = authorize('Captain')
```

### Preventing Self-Assigned Captain Role (`backend/controllers/authController.js`)
In `register`, any `role` field sent by the client is ignored and `role` is explicitly set to `'Athlete'`. Initial Captains are provisioned using `node scripts/seedCaptain.js`.

```javascript
const user = await User.create({
  name: normalizedName,
  email: normalizedEmail,
  password,
  role: 'Athlete',
  eventCategories: normalizeEventCategories(eventCategories, event),
  yearOfStudy: resolvedYear,
  profileImage: typeof profileImage === 'string' ? profileImage.trim() : '',
  ...(typeof group === 'string' && group.trim() ? { group: group.trim() } : {}),
})
```

---

## 6. MongoDB Data Models

| Model | Collection | Key Fields | Integrity & Indexes |
| :--- | :--- | :--- | :--- |
| `User` | `users` | `name`, `email`, `password`, `role` (`Captain` \| `Athlete`), `eventCategories`, `yearOfStudy`, `profileImage`, `group`, `color` | Unique `email`; `{ role: 1, yearOfStudy: 1 }`; `{ group: 1 }`; virtual `initials` |
| `Attendance` | `attendances` | `date`, `markedBy` (`User` ref), `records[]` (`athleteId`, `status`, `checkInTime`) | Date normalized to UTC midnight; unique `{ date: 1 }`; validator blocks duplicate `athleteId` in same session; `{ 'records.athleteId': 1, date: -1 }` |
| `Workout` | `workouts` | `title`, `description`, `eventCategory`, `date`, `createdBy` (`User` ref), `targetAthletes[]`, `instructions`, `group`, `location`, `duration`, `published` | `{ date: -1, eventCategory: 1 }`; `{ createdBy: 1 }`; `{ targetAthletes: 1 }` |
| `TimeTrial` | `timetrials` | `athleteId` (`User` ref), `eventCategory`, `timingInSeconds` (`> 0`), `trialDate`, `week`, `notes`, `recordedBy` (`User` ref) | Auto-computes ISO `week`; `{ athleteId: 1, eventCategory: 1, trialDate: -1 }`; `{ trialDate: -1 }`; `{ week: 1 }` |
| `UpcomingEvent` | `upcomingevents` | `eventName`, `eventCategory`, `date`, `time`, `location`, `description`, `createdBy` (`User` ref) | `{ date: 1, eventCategory: 1 }`; `{ createdBy: 1 }` |

---

## 7. REST API Endpoints

| Module | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Express + MongoDB connection status |
| **Auth** | `POST /api/auth/register` | Public | Register new account (always `Athlete`) |
| **Auth** | `POST /api/auth/login` | Public | Authenticate & issue JWT |
| **Auth** | `GET /api/auth/me` | Authenticated | Return current user profile |
| **Team** | `GET /api/team` | Authenticated | Shared team roster & summary counts |
| **Athletes** | `GET /api/athletes` | Authenticated | List/filter team roster |
| **Athletes** | `POST /api/athletes` | Captain only | Add teammate to roster |
| **Athletes** | `GET /api/athletes/:id` | Captain or Self | View private athlete profile |
| **Athletes** | `PUT /api/athletes/:id` | Captain or Self | Update profile (only Captains can change `role`) |
| **Attendance** | `POST /api/attendance` | Captain only | Mark or update attendance session by date |
| **Attendance** | `GET /api/attendance` | Captain only | List all attendance sessions |
| **Attendance** | `GET /api/attendance/my` | Authenticated | Own attendance history & attendance percentage |
| **Attendance** | `GET /api/attendance/:id` | Captain only | Get session details by ID |
| **Attendance** | `PUT /api/attendance/:id` | Captain only | Edit attendance session by ID |
| **Workouts** | `POST /api/workouts` | Captain only | Create/publish workout |
| **Workouts** | `GET /api/workouts` | Authenticated | Captains see all; Athletes see `published: true` |
| **Workouts** | `GET /api/workouts/:id` | Authenticated | Get workout (Athletes blocked on drafts) |
| **Workouts** | `PUT /api/workouts/:id` | Captain only | Update workout |
| **Workouts** | `DELETE /api/workouts/:id` | Captain only | Delete workout |
| **Time Trials** | `POST /api/timetrials` | Captain only | Record numeric time-trial result |
| **Time Trials** | `GET /api/timetrials` | Authenticated | View team time-trial results |
| **Time Trials** | `GET /api/timetrials/my` | Authenticated | Own time-trial history & personal bests |
| **Time Trials** | `GET /api/timetrials/athlete/:athleteId` | Authenticated | View athlete's time-trial history & PBs |
| **Events** | `POST /api/events` | Captain only | Create upcoming event |
| **Events** | `GET /api/events` | Authenticated | List upcoming/all events |
| **Events** | `GET /api/events/:id` | Authenticated | Get event details |
| **Events** | `PUT /api/events/:id` | Captain only | Update event |
| **Events** | `DELETE /api/events/:id` | Captain only | Delete event |

---

## 8. Frontend Integration (React + Axios)

### Axios Client & Interceptors (`sprintq/src/services/api.js`)
The frontend configures its API URL via `sprintq/.env` (`VITE_API_URL=http://localhost:5000/api`), attaches the JWT automatically on outgoing requests, and clears invalid sessions on `401` responses.

```javascript
import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'sprintq_token'
export const USER_STORAGE_KEY = 'sprintq_user'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      localStorage.removeItem(USER_STORAGE_KEY)
    }

    const message =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the SprintQ backend server. Make sure it is running on port 5000.'
        : error.message || 'Request failed')

    return Promise.reject(new Error(message))
  },
)
```

### Data Synchronization (`sprintq/src/context/AppDataContext.jsx`)
When an authenticated `user` is present, `AppDataContext` loads all domain resources in parallel using role-appropriate attendance endpoints (`attendanceApi.getAll()` for Captains vs. `attendanceApi.getMy()` for Athletes) and normalizes documents via `sprintq/src/utils/mappers.js`:

```javascript
const isCaptain = user.role === 'Captain'
const [teamData, attendanceData, workoutsData, trialsData, eventsData] = await Promise.all([
  teamApi.getTeam(),
  isCaptain ? attendanceApi.getAll() : attendanceApi.getMy(),
  workoutsApi.getAll(),
  timeTrialsApi.getAll(),
  eventsApi.getAll(),
])
```

---

## 9. Running & Verifying the Application

### 1. Start the Backend (`backend/`)
```powershell
cd backend
npm.cmd run dev
```

### 2. Start the Frontend (`sprintq/`)
```powershell
cd sprintq
npm.cmd run dev
```

### 3. Run Automated Verification Suites
```powershell
# Backend unit & schema tests
cd backend
npm.cmd run test:models
npm.cmd run test:auth
npm.cmd run test:team
npm.cmd run test:attendance
npm.cmd run test:workouts
npm.cmd run test:timetrials
npm.cmd run test:events

# Frontend lint & production build
cd ..\sprintq
npm.cmd run lint
npm.cmd run build
```
