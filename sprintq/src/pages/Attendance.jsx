import { useMemo, useState } from 'react'
import AttendanceTable from '../components/AttendanceTable.jsx'
import Icon from '../components/Icon.jsx'
import StatCard from '../components/StatCard.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAppData } from '../hooks/useAppData.js'
import { TODAY_ISO } from '../utils/today.js'

function Attendance() {
  const { user } = useAuth()
  const { athletes, attendance, attendanceStats, saveAttendance, loading, error } = useAppData()
  const isCaptain = user.role === 'Captain'
  const [selectedDate, setSelectedDate] = useState(TODAY_ISO)
  const [draftState, setDraftState] = useState({ date: '', records: [] })
  const [savedMessage, setSavedMessage] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  const dateRecords = useMemo(() => {
    const existingByAthlete = new Map(
      attendance
        .filter((record) => record.date === selectedDate)
        .map((record) => [record.athleteId, record]),
    )

    return athletes.map((athlete) => {
      const existing = existingByAthlete.get(athlete.id)
      if (existing) return existing
      return {
        id: `${selectedDate}-${athlete.id}`,
        athleteId: athlete.id,
        name: athlete.name,
        initials: athlete.initials,
        group: athlete.group,
        date: selectedDate,
        time: '—',
        status: 'Not marked',
        color: athlete.color,
      }
    })
  }, [attendance, athletes, selectedDate])

  const draftRecords = draftState.date === selectedDate ? draftState.records : dateRecords
  const rows = isCaptain
    ? draftRecords
    : attendance.filter((record) => record.athleteId === user.id)
  const presentCount = rows.filter((record) => record.status === 'Present' || record.status === 'Late').length
  const absentCount = rows.filter((record) => record.status === 'Absent').length
  const rate = !isCaptain && attendanceStats
    ? attendanceStats.attendancePercentage
    : rows.length
      ? Math.round((presentCount / rows.length) * 100)
      : 0

  const updateStatus = (id, status) => {
    const records = draftState.date === selectedDate ? draftState.records : dateRecords
    setDraftState({ date: selectedDate, records: records.map((record) => record.id === id ? { ...record, status, time: status === 'Absent' || status === 'Not marked' ? '—' : record.time === '—' ? '09:00 AM' : record.time } : record) })
    setSavedMessage('')
    setSaveError('')
  }

  const save = async () => {
    setSaving(true)
    setSaveError('')
    setSavedMessage('')
    try {
      const savedRows = await saveAttendance(selectedDate, draftRecords)
      setDraftState({ date: selectedDate, records: savedRows })
      setSavedMessage(`Attendance saved for ${new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en', { month: 'long', day: 'numeric' })}.`)
    } catch (err) {
      setSaveError(err.message || 'Failed to save attendance.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="welcome-row">
        <div><span className="eyebrow">{isCaptain ? 'TEAM CHECK-IN' : 'YOUR TRAINING HISTORY'}</span><h1>{isCaptain ? 'Attendance' : 'My attendance'}</h1><p className="page-intro">{isCaptain ? 'Keep track of who’s showing up and ready to train.' : 'A little consistency goes a long way. Here’s your attendance record.'}</p></div>
        {isCaptain && <button className="button button-primary" disabled={saving || loading} onClick={save} type="button"><Icon name="check" size={17} /> {saving ? 'Saving…' : 'Save attendance'}</button>}
      </div>
      {(error || saveError) && <div className="form-error" role="alert">{saveError || error}</div>}
      {loading && <p className="page-intro">Loading attendance records…</p>}
      <section className={`metrics-grid ${isCaptain ? 'attendance-metrics' : ''}`}>
        <StatCard detail={isCaptain ? 'athletes checked in today' : 'based on recorded sessions'} icon="calendar" label={isCaptain ? 'Present today' : 'Attendance rate'} tone="green" value={isCaptain ? `${presentCount} / ${rows.length}` : `${rate}%`} />
        <StatCard detail="including late check-ins" icon="check" label="Present days" tone="blue" value={rows.filter((record) => record.status === 'Present').length} />
        <StatCard detail="this season" icon="clock" label="Late arrivals" tone="orange" value={rows.filter((record) => record.status === 'Late').length} />
        <StatCard detail={isCaptain ? 'mark attendance before you go' : 'sessions missed'} icon="activity" label={isCaptain ? 'Attendance rate' : 'Absent days'} tone="purple" value={isCaptain ? `${rate}%` : absentCount} />
      </section>
      {isCaptain ? (
        <section className="surface table-surface">
          <div className="table-toolbar">
            <div><h2>Session check-in</h2><p>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })} · All training groups</p></div>
            <div className="toolbar-actions"><label className="date-picker-label">Attendance date<input aria-label="Attendance date" max="2027-12-31" onChange={(event) => { setSelectedDate(event.target.value); setSavedMessage('') }} type="date" value={selectedDate} /></label>{savedMessage && <span className="saved-message"><Icon name="check" size={14} />{savedMessage}</span>}</div>
          </div>
          <AttendanceTable editable onStatusChange={updateStatus} records={rows} />
          <div className="table-footer"><span>{rows.length} athletes on the roster</span><span className="live-indicator"><i /> {savedMessage ? 'Changes saved' : 'Unsaved changes'}</span></div>
        </section>
      ) : (
        <>
          <section className="surface attendance-personal-summary"><div className="personal-summary-icon"><Icon name="calendar" size={21} /></div><div><span className="eyebrow">KEEP YOUR STREAK GOING</span><h2>{rate >= 85 ? 'You’re showing up strong.' : 'Every session is a fresh start.'}</h2><p>Your attendance is calculated from all recorded training sessions.</p></div><div className="attendance-ring" style={{ '--percent': `${rate}%` }}><strong>{rate}<small>%</small></strong></div></section>
          <section className="surface table-surface"><div className="table-toolbar"><div><h2>Attendance history</h2><p>Your personal training check-ins</p></div><span className="eyebrow">SEASON 2026</span></div><AttendanceTable records={rows} /><div className="table-footer"><span>Showing {rows.length} recorded sessions</span><span className="live-indicator"><i /> Up to date</span></div></section>
        </>
      )}
    </>
  )
}

export default Attendance
