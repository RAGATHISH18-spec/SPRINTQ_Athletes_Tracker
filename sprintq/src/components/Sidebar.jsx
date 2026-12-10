import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Icon from './Icon.jsx'

const navigation = [
  { label: 'WORKSPACE', items: [
    { to: '/', label: 'Dashboard', icon: 'grid', end: true },
    { to: '/attendance', label: 'Attendance', icon: 'calendar' },
    { to: '/workouts', label: 'Workouts', icon: 'dumbbell' },
    { to: '/time-trials', label: 'Time trials', icon: 'stopwatch' },
  ] },
  { label: 'TEAM', items: [
    { to: '/events', label: 'Events', icon: 'trophy' },
    { to: '/team', label: 'Team', icon: 'users' },
    { to: '/profile', label: 'My profile', icon: 'user' },
  ] },
]

function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const signOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      {open && <button aria-label="Close menu" className="sidebar-scrim" onClick={onClose} />}
      <aside className={`sidebar${open ? ' sidebar-open' : ''}`}>
        <NavLink aria-label="SprintQ dashboard" className="brand" onClick={onClose} to="/">
          <span className="brand-mark"><span /></span><span className="brand-word">sprint<span>q</span></span>
        </NavLink>
        <div className="club-switcher">
          <span className="club-avatar">N</span><span className="club-copy"><strong>Northside AC</strong><small>Team workspace</small></span><Icon name="down" size={16} />
        </div>
        <nav aria-label="Main navigation" className="side-nav">
          {navigation.map((section) => (
            <div className="nav-section" key={section.label}>
              <p className="nav-section-label">{section.label}</p>
              {section.items.map((item) => (
                <NavLink className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`} end={item.end} key={item.to} onClick={onClose} to={item.to}>
                  <Icon name={item.icon} size={18} /><span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="season-card"><div className="season-heading"><span className="season-dot" /> 2026 SEASON</div><strong>Season is in full swing</strong><span className="season-progress"><i /></span><small>Week 32 of 40 <b>80%</b></small></div>
          <div className="sidebar-profile">
            <span className="profile-avatar">{user?.initials || 'SQ'}</span><span className="sidebar-profile-copy"><strong>{user?.name}</strong><small>{user?.role}</small></span>
            <button aria-label="Log out" className="icon-button sidebar-logout" onClick={signOut} title="Log out" type="button"><Icon name="logout" size={17} /></button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
