import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import StatCard from '../components/StatCard.jsx'
import TimeTrialTable from '../components/TimeTrialTable.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAppData } from '../hooks/useAppData.js'

function Profile() {
  const { user } = useAuth()
  const { attendance, trials } = useAppData()
  const myAttendance = attendance.filter((record) => record.athleteId === user.id)
  const myTrials = trials.filter((record) => record.athleteId === user.id).sort((a, b) => b.date.localeCompare(a.date))
  const attended = myAttendance.filter((record) => record.status === 'Present' || record.status === 'Late').length
  const attendanceRate = myAttendance.length ? Math.round((attended / myAttendance.length) * 100) : 0

  return (
    <>
      <div className="welcome-row"><div><span className="eyebrow">YOUR SPRINTQ PROFILE</span><h1>My profile</h1><p className="page-intro">Your details and performance, all in one place.</p></div><span className="role-chip role-chip-captain profile-role-chip">{user.role}</span></div>
      <section className="surface profile-hero"><div className="profile-hero-main"><Avatar color={user.color || 'mint'} initials={user.initials} size="profile" /><div><span className="eyebrow">NORTHSIDE ATHLETICS CLUB</span><h2>{user.name}</h2><p>{user.event} <span>·</span> {user.year}</p></div></div><span className="profile-member-id">MEMBER ID <strong>{user.id}</strong></span></section>
      <section className="metrics-grid profile-metrics"><StatCard detail="based on recorded sessions" icon="calendar" label="Attendance rate" tone="green" value={`${attendanceRate}%`} /><StatCard detail={`${myAttendance.length} sessions recorded`} icon="check" label="Training sessions" tone="orange" value={attended} /><StatCard detail={`${user.event} personal best`} icon="stopwatch" label="Time-trial results" tone="blue" value={myTrials.length} /><StatCard detail="final-year athletes lead as captains" icon="trophy" label="Team role" tone="purple" value={user.role} /></section>
      <div className="profile-details-grid"><section className="surface profile-info-card"><div className="panel-heading"><div><span className="eyebrow">PERSONAL DETAILS</span><h2>Your information</h2></div><span className="profile-edit-note"><Icon name="check" size={14} /> Up to date</span></div><dl className="profile-details"><div><dt>Full name</dt><dd>{user.name}</dd></div><div><dt>Email address</dt><dd>{user.email}</dd></div><div><dt>Athletic event</dt><dd>{user.event}</dd></div><div><dt>Year of study</dt><dd>{user.year}</dd></div><div><dt>Team role</dt><dd><span className={`role-chip ${user.role === 'Captain' ? 'role-chip-captain' : ''}`}>{user.role}</span></dd></div><div><dt>Training group</dt><dd>{user.group || 'Senior'}</dd></div></dl></section><section className="surface profile-progress-card"><div className="panel-heading"><div><span className="eyebrow">YOUR CONSISTENCY</span><h2>Attendance</h2></div><Icon className="profile-progress-icon" name="activity" size={20} /></div><div className="attendance-ring profile-ring" style={{ '--percent': `${attendanceRate}%` }}><strong>{attendanceRate}<small>%</small></strong></div><p>{attendanceRate >= 85 ? 'Great work showing up for your team.' : 'Keep building your training streak.'}</p><div className="profile-attendance-legend"><span><i /> Present / late <strong>{attended}</strong></span><span><i /> Absent <strong>{myAttendance.length - attended}</strong></span></div></section></div>
      <section className="surface table-surface profile-results"><div className="table-toolbar"><div><span className="eyebrow">YOUR PROGRESS</span><h2>Time-trial history</h2><p>Every result is a step towards your next personal best.</p></div></div><TimeTrialTable records={myTrials} /><div className="table-footer"><span>{myTrials.length} results recorded</span><span className="live-indicator"><i /> Personal history</span></div></section>
    </>
  )
}

export default Profile
