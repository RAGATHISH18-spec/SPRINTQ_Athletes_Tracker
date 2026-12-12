import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import {
  athletesApi,
  attendanceApi,
  eventsApi,
  teamApi,
  timeTrialsApi,
  workoutsApi,
} from '../services/api.js'
import {
  mapAttendanceSessions,
  mapEvent,
  mapMyAttendanceRecords,
  mapTimeTrials,
  mapUser,
  mapWorkout,
} from '../utils/mappers.js'
import AppDataContext from './appDataContext.js'

export function AppDataProvider({ children }) {
  const { user, updateSessionUser } = useAuth()
  const [athletes, setAthletes] = useState([])
  const [teamSummary, setTeamSummary] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [attendanceStats, setAttendanceStats] = useState(null)
  const [workouts, setWorkouts] = useState([])
  const [trials, setTrials] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshData = useCallback(async () => {
    if (!user) {
      setAthletes([])
      setTeamSummary(null)
      setAttendance([])
      setAttendanceStats(null)
      setWorkouts([])
      setTrials([])
      setEvents([])
      setError('')
      return
    }

    setLoading(true)
    setError('')
    try {
      const isCaptain = user.role === 'Captain'
      const [teamData, attendanceData, workoutsData, trialsData, eventsData] = await Promise.all([
        teamApi.getTeam(),
        isCaptain ? attendanceApi.getAll() : attendanceApi.getMy(),
        workoutsApi.getAll(),
        timeTrialsApi.getAll(),
        eventsApi.getAll(),
      ])

      const mappedMembers = (teamData.members || []).map(mapUser)
      setAthletes(mappedMembers)
      setTeamSummary(teamData.summary || null)

      if (isCaptain) {
        setAttendance(mapAttendanceSessions(attendanceData.sessions || []))
        setAttendanceStats(null)
      } else {
        setAttendance(mapMyAttendanceRecords(attendanceData.records || [], user))
        setAttendanceStats(attendanceData.stats || null)
      }

      setWorkouts((workoutsData.workouts || []).map(mapWorkout))
      setTrials(mapTimeTrials(trialsData.timeTrials || []))
      setEvents((eventsData.events || []).map(mapEvent))
    } catch (loadError) {
      setError(loadError.message || 'Failed to load SprintQ team data.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshData()
    }, 0)
    return () => clearTimeout(timer)
  }, [refreshData])

  const value = useMemo(
    () => ({
      athletes,
      teamSummary,
      attendance,
      attendanceStats,
      workouts,
      trials,
      events,
      loading,
      error,
      refreshData,
      async addAthlete(athlete) {
        const data = await athletesApi.create({
          name: athlete.name,
          email: athlete.email,
          eventCategories: athlete.eventCategories || (athlete.event ? [athlete.event] : []),
          yearOfStudy: athlete.yearOfStudy || athlete.year,
          role: athlete.role,
          group: athlete.group,
          color: athlete.color,
        })
        const created = mapUser(data.athlete)
        setAthletes((current) => [created, ...current])
        return created
      },
      async updateAthlete(athleteId, changes) {
        const data = await athletesApi.update(athleteId, {
          name: changes.name,
          email: changes.email,
          eventCategories: changes.eventCategories || (changes.event ? [changes.event] : undefined),
          yearOfStudy: changes.yearOfStudy || changes.year,
          role: changes.role,
          group: changes.group,
          profileImage: changes.profileImage,
          color: changes.color,
        })
        const updated = mapUser(data.athlete)
        setAthletes((current) =>
          current.map((athlete) => (athlete.id === athleteId ? updated : athlete)),
        )
        if (user && user.id === athleteId) {
          updateSessionUser(updated)
        }
        return updated
      },
      async saveAttendance(date, draftRecords) {
        const payloadRecords = draftRecords
          .filter((record) => record.status && record.status !== 'Not marked')
          .map((record) => ({
            athleteId: record.athleteId,
            status: record.status,
            checkInTime: record.status === 'Absent' ? '—' : record.time && record.time !== '—' ? record.time : '09:00 AM',
          }))

        if (payloadRecords.length === 0) {
          throw new Error('Mark at least one athlete as Present, Absent, or Late before saving.')
        }

        const data = await attendanceApi.mark({
          date,
          records: payloadRecords,
        })

        const savedRows = mapAttendanceSessions([data.attendance])
        setAttendance((current) => [
          ...savedRows,
          ...current.filter((record) => record.date !== date),
        ])
        return savedRows
      },
      async addWorkout(workout) {
        const data = await workoutsApi.create({
          title: workout.title,
          description: workout.description,
          eventCategory: workout.eventCategory || workout.category,
          date: workout.date,
          instructions: workout.instructions,
          group: workout.group,
          location: workout.location,
          duration: workout.duration,
          published: workout.published ?? true,
        })
        const created = mapWorkout(data.workout)
        setWorkouts((current) => [created, ...current])
        return created
      },
      async updateWorkout(workoutId, changes) {
        const data = await workoutsApi.update(workoutId, {
          title: changes.title,
          description: changes.description,
          eventCategory: changes.eventCategory || changes.category,
          date: changes.date,
          instructions: changes.instructions,
          group: changes.group,
          location: changes.location,
          duration: changes.duration,
          published: changes.published,
        })
        const updated = mapWorkout(data.workout)
        setWorkouts((current) =>
          current.map((workout) => (workout.id === workoutId ? updated : workout)),
        )
        return updated
      },
      async deleteWorkout(workoutId) {
        await workoutsApi.remove(workoutId)
        setWorkouts((current) => current.filter((workout) => workout.id !== workoutId))
      },
      async addTrial(trial) {
        const data = await timeTrialsApi.create({
          athleteId: trial.athleteId,
          eventCategory: trial.eventCategory || trial.event,
          timingInSeconds: Number(trial.timingInSeconds ?? trial.time),
          trialDate: trial.trialDate || trial.date,
          notes: trial.notes || '',
        })
        const refreshed = await timeTrialsApi.getAll()
        const mapped = mapTimeTrials(refreshed.timeTrials || [])
        setTrials(mapped)
        return data.timeTrial
      },
      async addEvent(event) {
        const data = await eventsApi.create({
          eventName: event.eventName || event.title,
          eventCategory: event.eventCategory || event.category,
          date: event.date,
          time: event.time,
          location: event.location || event.place,
          description: event.description,
        })
        const created = mapEvent(data.event)
        setEvents((current) => [...current, created].sort((a, b) => a.date.localeCompare(b.date)))
        return created
      },
      async updateEvent(eventId, changes) {
        const data = await eventsApi.update(eventId, {
          eventName: changes.eventName || changes.title,
          eventCategory: changes.eventCategory || changes.category,
          date: changes.date,
          time: changes.time,
          location: changes.location || changes.place,
          description: changes.description,
        })
        const updated = mapEvent(data.event)
        setEvents((current) =>
          current
            .map((event) => (event.id === eventId ? updated : event))
            .sort((a, b) => a.date.localeCompare(b.date)),
        )
        return updated
      },
      async deleteEvent(eventId) {
        await eventsApi.remove(eventId)
        setEvents((current) => current.filter((event) => event.id !== eventId))
      },
    }),
    [
      athletes,
      teamSummary,
      attendance,
      attendanceStats,
      workouts,
      trials,
      events,
      loading,
      error,
      refreshData,
      user,
      updateSessionUser,
    ],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}
