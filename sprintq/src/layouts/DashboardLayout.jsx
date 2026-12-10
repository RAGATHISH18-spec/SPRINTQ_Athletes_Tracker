import { useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Sidebar from '../components/Sidebar.jsx'

const titles = {
  '/': 'Dashboard',
  '/attendance': 'Attendance',
  '/workouts': 'Workouts',
  '/time-trials': 'Time trials',
  '/events': 'Events',
  '/team': 'Team',
  '/profile': 'My profile',
}

function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const location = useLocation()
  const pageTitle = useMemo(() => titles[location.pathname] || 'Dashboard', [location.pathname])

  return (
    <div className="app-shell">
      <Sidebar onClose={() => setMenuOpen(false)} open={menuOpen} />
      <main className="main-panel">
        <Navbar onMenuClick={() => setMenuOpen(true)} onSearchChange={setSearchTerm} pageTitle={pageTitle} searchTerm={searchTerm} />
        <div className="page-content"><Outlet context={{ searchTerm, setSearchTerm }} /></div>
      </main>
    </div>
  )
}

export default DashboardLayout
