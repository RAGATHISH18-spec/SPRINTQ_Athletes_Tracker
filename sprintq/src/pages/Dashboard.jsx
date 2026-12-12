import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import EventCard from '../components/EventCard.jsx'
import Icon from '../components/Icon.jsx'
import StatCard from '../components/StatCard.jsx'
import TimeTrialTable from '../components/TimeTrialTable.jsx'
import formatTime from '../utils/formatTime.js'
import { useAuth } from '../hooks/useAuth.js'
import { useAppData } from '../hooks/useAppData.js'
import { TODAY_ISO, TODAY_LONG } from '../utils/today.js'

function Dashboard() {
  const { user } = useAuth()
  const { athletes, attendance, attendanceStats, events, trials, workouts, loading, error } = useAppData()
  const isCaptain = user.role === 'Captain'
  const personalAttendance = attendance.filter((record) => record.athleteId === user.id)
  const personalTrials = trials.filter((record) => record.athleteId === user.id)
  const personalWorkouts = workouts.filter((workout) => workout.category === user.event || workout.category === 'All events')
  const todayAttendance = attendance.filter((record) => record.date === TODAY_ISO)
  const teamAttendanceRate = attendance.length
    ? Math.round((attendance.filter((record) => record.status === 'Present' || record.status === 'Late').length / attendance.length) * 100)
    : 0
  const attendanceRate = attendanceStats
    ? attendanceStats.attendancePercentage
    : personalAttendance.length
      ? Math.round((personalAttendance.filter((record) => record.status === 'Present' || record.status === 'Late').length / personalAttendance.length) * 100)
      : 0
  const activeTrials = isCaptain ? trials : personalTrials
  const activeEvents = events.filter((event) => event.date >= TODAY_ISO)
  const todayLabel = TODAY_LONG
  const displayName = user.name.split(' ')[0]
  const eventTrials = personalTrials.filter((trial) => trial.event === user.event)
  const isJumpEvent = user.event === 'Long Jump' || user.event === 'High Jump'
  const bestResult = eventTrials.length
    ? isJumpEvent ? Math.max(...eventTrials.map((trial) => trial.time)) : Math.min(...eventTrials.map((trial) => trial.time))
    : null

  return (
    <>
      <div className="welcome-row">
        <div><span className="eyebrow">{todayLabel.toUpperCase()}</span><h1>Good morning, {displayName} <span className="wave">✳</span></h1><p className="page-intro">{isCaptain ? 'Here’s your squad’s pulse. Let’s make today count.' : 'Your training, your progress, your next personal best.'}</p></div>
        {isCaptain
          ? <Link className="button button-primary" to="/attendance"><Icon name="calendar" size={17} /> Take attendance</Link>
          : <Link className="button button-primary" to="/workouts"><Icon name="dumbbell" size={17} /> View my workouts</Link>}
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      {loading && <p className="page-intro">Loading team data…</p>}

      <section aria-label={isCaptain ? 'Team statistics' : 'Your statistics'} className="metrics-grid">
        {isCaptain ? <>
          <StatCard change="8.2%" detail="across all event groups" icon="users" label="Team athletes" tone="green" value={athletes.length} />
          <StatCard detail="final-year athletes" icon="user" label="Team captains" tone="purple" value={athletes.filter((athlete) => athlete.role === 'Captain').length} />
          <StatCard change="3.1%" detail="of registered athletes" icon="calendar" label="Today's attendance" tone="orange" value={`${Math.round((todayAttendance.filter((record) => record.status === 'Present' || record.status === 'Late').length / Math.max(todayAttendance.length, 1)) * 100)}%`} />
          <StatCard change="12.5%" detail="this training week" icon="stopwatch" label="Time trials logged" tone="blue" value={trials.length} />
        </> : <>
          <StatCard detail="based on your check-ins" icon="calendar" label="My attendance" tone="green" value={`${attendanceRate}%`} />
          <StatCard detail={`${personalAttendance.filter((record) => record.status === 'Present').length} present · ${personalAttendance.filter((record) => record.status === 'Absent').length} absent`} icon="check" label="Sessions attended" tone="orange" value={`${personalAttendance.filter((record) => record.status === 'Present').length} / ${personalAttendance.length}`} />
          <StatCard detail={`${user.event} season best`} icon="stopwatch" label="Personal best" tone="blue" value={bestResult ? formatTime(bestResult, user.event) : '—'} />
          <StatCard detail="assigned to your event" icon="dumbbell" label="My workouts" tone="purple" value={personalWorkouts.length} />
        </>}
      </section>

      <section className="dashboard-main-grid">
        <article className="surface activity-panel performance-panel">
          <div className="panel-heading"><div><span className="eyebrow">{isCaptain ? 'TEAM PERFORMANCE' : 'YOUR PROGRESS'}</span><h2>{isCaptain ? 'Season at a glance' : `${user.event} performance`}</h2></div><Link className="text-link" to="/time-trials">View trials <Icon name="arrowRight" size={15} /></Link></div>
          <div className="activity-summary"><strong>{isCaptain ? teamAttendanceRate : bestResult ? formatTime(bestResult, user.event).replace(/[ms]$/, '') : '—'}<span>{isCaptain ? '%' : isJumpEvent ? 'm' : 's'}</span></strong><span className="trend-pill"><Icon name="arrowUp" size={13} /> {isCaptain ? `${trials.length} trials` : `${personalTrials.length} trials`}</span><small>{isCaptain ? 'overall recorded attendance' : 'personal best this season'}</small></div>
          <div aria-label="Weekly training activity" className="activity-chart" role="img">
            <div className="chart-grid"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><i /><i /><i /><i /></div>
            <div className="chart-bars">{[64, 84, 56, 95, 72, 47, 30].map((value, index) => <div className="chart-column" key={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}><div className={`chart-bar${index === 3 ? ' chart-bar-highlight' : ''}`} style={{ height: `${value}%` }} /><span>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}</span></div>)}</div>
          </div>
        </article>
        <article className="surface sessions-panel">
          <div className="panel-heading"><div><span className="eyebrow">{isCaptain ? 'TEAM PULSE' : 'YOUR PLAN'}</span><h2>{isCaptain ? 'Recent activity' : 'Latest workouts'}</h2></div><Link aria-label="View all workouts" className="icon-button subtle-button" to={isCaptain ? '/team' : '/workouts'}><Icon name="arrowRight" size={18} /></Link></div>
          <div className="session-list">
            {(isCaptain ? activeTrials.slice(0, 3).map((trial) => ({ id: trial.id, title: `${trial.name} recorded ${formatTime(trial.time, trial.event)}`, sub: `${trial.event} · ${trial.date}`, initials: trial.initials, color: trial.color })) : personalWorkouts.slice(0, 3).map((workout) => ({ id: workout.id, title: workout.title, sub: `${workout.duration} · ${workout.group}`, initials: user.initials, color: user.color }))).map((item) => (
              <div className="activity-feed-item" key={item.id}><Avatar color={item.color} initials={item.initials} /><span><strong>{item.title}</strong><small>{item.sub}</small></span><i /></div>
            ))}
            {isCaptain && activeTrials.length === 0 && <p className="empty-state">No recent time trials recorded yet.</p>}
            {!isCaptain && personalWorkouts.length === 0 && <p className="empty-state">No workouts assigned to your event yet.</p>}
          </div>
          <Link className="text-link sessions-link" to={isCaptain ? '/team' : '/workouts'}>{isCaptain ? 'Open team roster' : 'See your training plan'} <Icon name="arrowRight" size={15} /></Link>
        </article>
      </section>

      <section className="surface roster-preview dashboard-results">
        <div className="panel-heading roster-heading"><div><span className="eyebrow">{isCaptain ? 'LATEST RESULTS' : 'YOUR LATEST RESULTS'}</span><h2>{isCaptain ? 'Time trials' : 'Performance history'}</h2></div><Link className="text-link" to="/time-trials">All results <Icon name="arrowRight" size={15} /></Link></div>
        <TimeTrialTable records={activeTrials.slice(0, 4)} />
      </section>

      <section className="dashboard-events">
        <div className="panel-heading"><div><span className="eyebrow">MARK YOUR CALENDAR</span><h2>Upcoming events</h2></div><Link className="text-link" to="/events">All events <Icon name="arrowRight" size={15} /></Link></div>
        {activeEvents.length
          ? <div className="dashboard-event-grid">{activeEvents.slice(0, 2).map((event) => <EventCard event={event} key={event.id} />)}</div>
          : <div className="surface empty-panel"><Icon name="calendar" size={22} /><p>No upcoming events scheduled yet.</p></div>}
      </section>
    </>
  )
}

export default Dashboard
