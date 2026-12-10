import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Icon from './Icon.jsx'
import { TODAY_SHORT } from '../utils/today.js'

function Navbar({ pageTitle, onMenuClick, searchTerm, onSearchChange }) {
  const { user, logout } = useAuth()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()
  const dateLabel = TODAY_SHORT

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <button aria-label="Open navigation menu" className="mobile-menu" onClick={onMenuClick} type="button"><Icon name="menu" /></button>
        <div><div className="breadcrumb"><span>Northside AC</span><Icon name="chevron" size={13} /><strong>{pageTitle}</strong></div><p className="topbar-date">{dateLabel} <span>·</span> 2026 season</p></div>
      </div>
      <div className="topbar-actions">
        <form className="top-search" onSubmit={(event) => { event.preventDefault(); navigate('/team') }}>
          <Icon name="search" size={16} /><input aria-label="Search athletes" onChange={(event) => onSearchChange(event.target.value)} placeholder="Search athletes..." value={searchTerm} /><kbd>⌘ K</kbd>
        </form>
        <span className="topbar-season"><span className="season-dot" /> In season</span>
        <div className="notification-wrap">
          <button aria-expanded={notificationsOpen} aria-label="Notifications" className="icon-button notification-button" onClick={() => setNotificationsOpen(!notificationsOpen)} type="button"><Icon name="bell" size={19} /><i /></button>
          {notificationsOpen && <div className="notification-popover"><strong>You're all caught up</strong><p>New updates from your team will show up here.</p></div>}
        </div>
        <span className="topbar-divider" />
        <div className="profile-menu-wrap">
          <button aria-expanded={profileOpen} aria-label="Open user menu" className="topbar-user" onClick={() => setProfileOpen(!profileOpen)} type="button"><span className="profile-avatar">{user?.initials || 'SQ'}</span><Icon name="down" size={15} /></button>
          {profileOpen && <div className="profile-popover"><strong>{user?.name}</strong><small>{user?.role}</small><Link onClick={() => setProfileOpen(false)} to="/profile"><Icon name="user" size={15} /> My profile</Link><button onClick={() => { logout(); navigate('/login', { replace: true }) }} type="button"><Icon name="logout" size={15} /> Log out</button></div>}
        </div>
      </div>
    </header>
  )
}

export default Navbar
