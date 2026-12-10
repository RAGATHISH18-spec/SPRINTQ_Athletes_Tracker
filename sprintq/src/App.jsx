import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Attendance from './pages/Attendance.jsx'
import Workouts from './pages/Workouts.jsx'
import TimeTrials from './pages/TimeTrials.jsx'
import Events from './pages/Events.jsx'
import Team from './pages/Team.jsx'
import Profile from './pages/Profile.jsx'
import { useAuth } from './hooks/useAuth.js'
import './App.css'

function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route element={user ? <Navigate replace to="/" /> : <Login />} path="/login" />
      <Route element={user ? <Navigate replace to="/" /> : <Register />} path="/register" />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route element={<Dashboard />} index />
          <Route element={<Attendance />} path="attendance" />
          <Route element={<Workouts />} path="workouts" />
          <Route element={<TimeTrials />} path="time-trials" />
          <Route element={<Events />} path="events" />
          <Route element={<Team />} path="team" />
          <Route element={<Profile />} path="profile" />
        </Route>
      </Route>
      <Route element={<Navigate replace to={user ? '/' : '/login'} />} path="*" />
    </Routes>
  )
}

export default App
