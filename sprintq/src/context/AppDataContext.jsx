import { useMemo, useState } from 'react'
import AppDataContext from './appDataContext.js'
import { athletes as initialAthletes, attendanceRecords as initialAttendance, events as initialEvents, trialRecords as initialTrials, workouts as initialWorkouts } from '../data/mockData.js'

export function AppDataProvider({ children }) {
  const [athletes, setAthletes] = useState(initialAthletes)
  const [attendance, setAttendance] = useState(initialAttendance)
  const [workouts, setWorkouts] = useState(initialWorkouts)
  const [trials, setTrials] = useState(initialTrials)
  const [events, setEvents] = useState(initialEvents)

  const value = useMemo(() => ({
    athletes,
    attendance,
    workouts,
    trials,
    events,
    addAthlete(athlete) { setAthletes((current) => [{ ...athlete, id: `SQ-${String(current.length + 1).padStart(3, '0')}` }, ...current]) },
    updateAthlete(athleteId, changes) { setAthletes((current) => current.map((athlete) => athlete.id === athleteId ? { ...athlete, ...changes } : athlete)) },
    saveAttendance(records) { setAttendance(records) },
    addWorkout(workout) { setWorkouts((current) => [{ ...workout, id: `work-${Date.now()}` }, ...current]) },
    updateWorkout(workoutId, changes) { setWorkouts((current) => current.map((workout) => workout.id === workoutId ? { ...workout, ...changes } : workout)) },
    addTrial(trial) { setTrials((current) => [{ ...trial, id: `trial-${Date.now()}` }, ...current]) },
    addEvent(event) { setEvents((current) => [{ ...event, id: `event-${Date.now()}` }, ...current]) },
    updateEvent(eventId, changes) { setEvents((current) => current.map((event) => event.id === eventId ? { ...event, ...changes } : event)) },
  }), [athletes, attendance, workouts, trials, events])

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}
