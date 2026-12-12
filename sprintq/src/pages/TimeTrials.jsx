import { useMemo, useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import TimeTrialTable from '../components/TimeTrialTable.jsx'
import formatTime from '../utils/formatTime.js'
import { useAuth } from '../hooks/useAuth.js'
import { useAppData } from '../hooks/useAppData.js'
import { TODAY_ISO } from '../utils/today.js'

const eventOptions = ['100m', '200m', '400m', '800m', '1500m', 'Long Jump', 'High Jump', 'Hurdles']

function TimeTrials() {
  const { user } = useAuth()
  const { athletes, trials, addTrial, loading, error } = useAppData()
  const isCaptain = user.role === 'Captain'
  const [showForm, setShowForm] = useState(false)
  const [trialEvent, setTrialEvent] = useState('100m')
  const [selectedAthlete, setSelectedAthlete] = useState(isCaptain ? 'all' : user.id)
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const visibleTrials = useMemo(() => {
    const scoped = isCaptain
      ? selectedAthlete === 'all' ? trials : trials.filter((trial) => trial.athleteId === selectedAthlete)
      : trials.filter((trial) => trial.athleteId === user.id)
    return [...scoped].sort((a, b) => b.date.localeCompare(a.date))
  }, [isCaptain, selectedAthlete, trials, user.id])
  const latestResult = visibleTrials[0]
  const bestEvent = latestResult?.event || user.event
  const performanceTrials = visibleTrials.filter((trial) => trial.event === bestEvent).slice(0, 7).reverse()
  const athleteOptions = isCaptain ? athletes : [user]
  const bestEventTrials = visibleTrials.filter((trial) => trial.event === bestEvent)
  const isJumpEvent = bestEvent === 'Long Jump' || bestEvent === 'High Jump'
  const bestResult = bestEventTrials.length
    ? isJumpEvent ? Math.max(...bestEventTrials.map((trial) => trial.time)) : Math.min(...bestEventTrials.map((trial) => trial.time))
    : null
  const performanceValues = performanceTrials.map((trial) => trial.time)
  const fastest = performanceValues.length ? Math.min(...performanceValues) : 0
  const slowest = performanceValues.length ? Math.max(...performanceValues) : 1

  const createTrial = async (event) => {
    event.preventDefault()
    setFormError('')
    const form = new FormData(event.currentTarget)
    const athlete = athletes.find((person) => person.id === form.get('athleteId'))
    const eventName = form.get('event').toString()
    const resultTime = Number(form.get('time'))
    if (!athlete || !Number.isFinite(resultTime) || resultTime <= 0) {
      setFormError('Choose an athlete and enter a valid time.')
      return
    }
    setSaving(true)
    try {
      await addTrial({
        athleteId: athlete.id,
        eventCategory: eventName,
        timingInSeconds: resultTime,
        trialDate: form.get('date').toString(),
        notes: form.get('notes')?.toString().trim() || '',
      })
      setShowForm(false)
      setMessage('Time-trial result added to performance history.')
    } catch (err) {
      setFormError(err.message || 'Failed to record time trial.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="welcome-row"><div><span className="eyebrow">MEASURE EVERY MILLISECOND</span><h1>{isCaptain ? 'Time trials' : 'My performance'}</h1><p className="page-intro">{isCaptain ? 'A clear view of progress, personal bests, and what’s next.' : `Track your ${user.event} results and progress over time.`}</p></div>{isCaptain && <button className="button button-primary" onClick={() => setShowForm(true)} type="button"><Icon name="plus" size={17} /> Add result</button>}</div>
      {error && <div className="form-error" role="alert">{error}</div>}
      {loading && <p className="page-intro">Loading time-trial results…</p>}
      {message && <div className="success-banner" role="status"><Icon name="check" size={16} />{message}<button aria-label="Dismiss message" onClick={() => setMessage('')} type="button"><Icon name="close" size={15} /></button></div>}
      <section className="trial-highlight-grid">
        <article className="trial-highlight surface"><span className="eyebrow">{isCaptain ? 'LATEST RESULT' : `${user.event.toUpperCase()} · SEASON BEST`}</span><div className="fastest-time">{bestResult ? formatTime(bestResult, latestResult?.event || user.event) : '—'}</div><div className="fastest-athlete"><Avatar color={isCaptain ? latestResult?.color : user.color} initials={isCaptain ? latestResult?.initials || '—' : user.initials} size="small" /><span><strong>{isCaptain ? latestResult?.name || 'No results yet' : user.name}</strong><small>{latestResult ? `Latest trial · ${new Date(`${latestResult.date}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}` : 'Your first recorded time will appear here'}</small></span><span className="record-mark">PB</span></div></article>
        <article className="trial-stats surface"><div><span className="eyebrow">{isCaptain ? 'TEAM TRIALS RECORDED' : 'YOUR TRIALS RECORDED'}</span><strong>{visibleTrials.length}</strong><small>{isCaptain ? 'across your athletics team' : 'for your performance history'}</small></div><span className="trial-stats-icon"><Icon name="stopwatch" size={22} /></span><div className="trial-stat-bottom"><span>Personal bests improved</span><strong>{visibleTrials.filter((trial) => trial.change < 0).length} <small>recent records</small></strong></div></article>
      </section>
      <section className="surface performance-history">
        <div className="table-toolbar"><div><span className="eyebrow">WEEKLY PROGRESS</span><h2>Performance history</h2><p>{performanceTrials.length ? `Latest ${performanceTrials.length} trial results` : 'Your times will appear here after your first trial.'}</p></div>{isCaptain && <select aria-label="Filter results by athlete" className="select-button select-native" onChange={(event) => setSelectedAthlete(event.target.value)} value={selectedAthlete}><option value="all">All athletes</option>{athletes.map((athlete) => <option key={athlete.id} value={athlete.id}>{athlete.name}</option>)}</select>}</div>
        <div aria-label="Time-trial performance by week" className="performance-chart" role="img">{performanceTrials.map((trial) => { const span = Math.max(slowest - fastest, 0.1); const difference = isJumpEvent ? slowest - trial.time : trial.time - fastest; const height = 88 - (difference / span) * 45; return <div className="performance-point" key={trial.id}><strong>{formatTime(trial.time, trial.event)}</strong><span className="performance-bar" style={{ height: `${height}%` }} /><small>{new Date(`${trial.date}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</small></div> })}{performanceTrials.length === 0 && <p className="empty-state">No time-trial results have been recorded yet.</p>}</div>
      </section>
      <section className="surface table-surface trials-results-surface"><div className="table-toolbar"><div><h2>{isCaptain ? 'Recent results' : 'My results'}</h2><p>Latest weekly time-trial records</p></div></div><TimeTrialTable records={visibleTrials} /><div className="table-footer"><span>Showing {visibleTrials.length} results</span><span className="live-indicator"><i /> Performance history</span></div></section>
      {showForm && <Modal eyebrow="WEEKLY TIME TRIAL" onClose={() => { setShowForm(false); setFormError('') }} title="Add a result"><p className="modal-copy">Record an athlete’s latest performance for their event.</p><form className="invite-form" onSubmit={createTrial}>{formError && <div className="form-error" role="alert">{formError}</div>}<label>Athlete<select name="athleteId" required>{athleteOptions.map((athlete) => <option key={athlete.id} value={athlete.id}>{athlete.name}</option>)}</select></label><div className="form-row"><label>Event<select onChange={(event) => setTrialEvent(event.target.value)} value={trialEvent} name="event">{eventOptions.map((eventName) => <option key={eventName}>{eventName}</option>)}</select></label><label>{trialEvent === 'Long Jump' || trialEvent === 'High Jump' ? 'Mark (meters)' : 'Time (seconds)'}<input min="0.01" name="time" placeholder={trialEvent === 'Long Jump' ? 'e.g. 5.84' : 'e.g. 11.42'} required step="0.01" type="number" /></label></div><label>Trial date<input defaultValue={TODAY_ISO} name="date" required type="date" /></label><label>Notes<input maxLength="200" name="notes" placeholder="Optional wind or split notes" /></label><button className="button button-primary invite-submit" disabled={saving} type="submit"><Icon name="check" size={16} /> {saving ? 'Saving…' : 'Save result'}</button></form></Modal>}
    </>
  )
}

export default TimeTrials
