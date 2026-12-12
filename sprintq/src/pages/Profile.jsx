import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import StatCard from '../components/StatCard.jsx'
import TimeTrialTable from '../components/TimeTrialTable.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAppData } from '../hooks/useAppData.js'

const eventOptions = ['100m', '200m', '400m', '800m', '1500m', 'Long Jump', 'High Jump', 'Hurdles', 'Other']

function Profile() {
  const { user } = useAuth()
  const { attendance, attendanceStats, trials, updateAthlete, loading, error } = useAppData()
  const [showEdit, setShowEdit] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [message, setMessage] = useState('')
  const myAttendance = attendance.filter((record) => record.athleteId === user.id)
  const myTrials = trials.filter((record) => record.athleteId === user.id).sort((a, b) => b.date.localeCompare(a.date))
  const attended = attendanceStats
    ? attendanceStats.attendedCount
    : myAttendance.filter((record) => record.status === 'Present' || record.status === 'Late').length
  const totalSessions = attendanceStats ? attendanceStats.totalSessions : myAttendance.length
  const attendanceRate = attendanceStats
    ? attendanceStats.attendancePercentage
    : myAttendance.length
      ? Math.round((attended / myAttendance.length) * 100)
      : 0

  const saveProfile = async (event) => {
    event.preventDefault()
    setFormError('')
    setSaving(true)
    const form = new FormData(event.currentTarget)
    try {
      await updateAthlete(user.id, {
        name: form.get('name').toString().trim(),
        event: form.get('event').toString(),
        yearOfStudy: form.get('year').toString(),
        group: form.get('group').toString(),
      })
      setShowEdit(false)
      setMessage('Profile updated.')
    } catch (err) {
      setFormError(err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="welcome-row"><div><span className="eyebrow">YOUR SPRINTQ PROFILE</span><h1>My profile</h1><p className="page-intro">Your details and performance, all in one place.</p></div><button className="button button-primary" onClick={() => { setFormError(''); setShowEdit(true) }} type="button"><Icon name="user" size={16} /> Edit profile</button></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      {loading && <p className="page-intro">Loading your profile…</p>}
      {message && <div className="success-banner" role="status"><Icon name="check" size={16} />{message}<button aria-label="Dismiss message" onClick={() => setMessage('')} type="button"><Icon name="close" size={15} /></button></div>}
      <section className="surface profile-hero"><div className="profile-hero-main"><Avatar color={user.color || 'mint'} initials={user.initials} size="profile" /><div><span className="eyebrow">NORTHSIDE ATHLETICS CLUB</span><h2>{user.name}</h2><p>{user.event} <span>·</span> {user.year}</p></div></div><span className="profile-member-id">ROLE <strong>{user.role}</strong></span></section>
      <section className="metrics-grid profile-metrics"><StatCard detail="based on recorded sessions" icon="calendar" label="Attendance rate" tone="green" value={`${attendanceRate}%`} /><StatCard detail={`${totalSessions} sessions recorded`} icon="check" label="Training sessions" tone="orange" value={attended} /><StatCard detail={`${user.event} personal best`} icon="stopwatch" label="Time-trial results" tone="blue" value={myTrials.length} /><StatCard detail="final-year athletes lead as captains" icon="trophy" label="Team role" tone="purple" value={user.role} /></section>
      <div className="profile-details-grid"><section className="surface profile-info-card"><div className="panel-heading"><div><span className="eyebrow">PERSONAL DETAILS</span><h2>Your information</h2></div><span className="profile-edit-note"><Icon name="check" size={14} /> Up to date</span></div><dl className="profile-details"><div><dt>Full name</dt><dd>{user.name}</dd></div><div><dt>Email address</dt><dd>{user.email}</dd></div><div><dt>Athletic event</dt><dd>{user.event}</dd></div><div><dt>Year of study</dt><dd>{user.year}</dd></div><div><dt>Team role</dt><dd><span className={`role-chip ${user.role === 'Captain' ? 'role-chip-captain' : ''}`}>{user.role}</span></dd></div><div><dt>Training group</dt><dd>{user.group || 'Senior'}</dd></div></dl></section><section className="surface profile-progress-card"><div className="panel-heading"><div><span className="eyebrow">YOUR CONSISTENCY</span><h2>Attendance</h2></div><Icon className="profile-progress-icon" name="activity" size={20} /></div><div className="attendance-ring profile-ring" style={{ '--percent': `${attendanceRate}%` }}><strong>{attendanceRate}<small>%</small></strong></div><p>{attendanceRate >= 85 ? 'Great work showing up for your team.' : 'Keep building your training streak.'}</p><div className="profile-attendance-legend"><span><i /> Present / late <strong>{attended}</strong></span><span><i /> Absent <strong>{totalSessions - attended}</strong></span></div></section></div>
      <section className="surface table-surface profile-results"><div className="table-toolbar"><div><span className="eyebrow">YOUR PROGRESS</span><h2>Time-trial history</h2><p>Every result is a step towards your next personal best.</p></div></div><TimeTrialTable records={myTrials} /><div className="table-footer"><span>{myTrials.length} results recorded</span><span className="live-indicator"><i /> Personal history</span></div></section>
      {showEdit && <Modal eyebrow="MY PROFILE" onClose={() => setShowEdit(false)} title="Edit my profile"><p className="modal-copy">Keep your athletic details current.</p><form className="invite-form" onSubmit={saveProfile}>{formError && <div className="form-error" role="alert">{formError}</div>}<label>Full name<input autoFocus defaultValue={user.name} maxLength="70" name="name" required /></label><div className="form-row"><label>Athletic event<select defaultValue={user.event} name="event">{eventOptions.map((ev) => <option key={ev}>{ev}</option>)}</select></label><label>Year of study<select defaultValue={user.year} name="year">{['1st year', '2nd year', '3rd year', '4th year'].map((yr) => <option key={yr}>{yr}</option>)}</select></label></div><label>Training group<select defaultValue={user.group || 'Senior'} name="group"><option>Senior</option><option>U18</option><option>Development</option></select></label><button className="button button-primary invite-submit" disabled={saving} type="submit"><Icon name="check" size={16} /> {saving ? 'Saving…' : 'Save profile'}</button></form></Modal>}
    </>
  )
}

export default Profile
