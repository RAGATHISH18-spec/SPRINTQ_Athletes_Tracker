import { useState } from 'react'
import EventCard from '../components/EventCard.jsx'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAppData } from '../hooks/useAppData.js'
import { TODAY_ISO } from '../utils/today.js'

function Events() {
  const { user } = useAuth()
  const { events, addEvent, updateEvent, deleteEvent, loading, error } = useAppData()
  const isCaptain = user.role === 'Captain'
  const [showForm, setShowForm] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [filter, setFilter] = useState('All events')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const [year, month] = TODAY_ISO.split('-').map(Number)
    return new Date(year, month - 1, 1, 12)
  })
  const visibleEvents = events.filter((event) => filter === 'All events' || event.category === filter)
    .sort((a, b) => a.date.localeCompare(b.date))

  const createEvent = async (submitEvent) => {
    submitEvent.preventDefault()
    setFormError('')
    setSaving(true)
    const form = new FormData(submitEvent.currentTarget)
    const category = form.get('category').toString()
    const eventDetails = {
      title: form.get('title').toString().trim(),
      category,
      date: form.get('date').toString(),
      time: form.get('time').toString(),
      place: form.get('place').toString().trim(),
      description: form.get('description').toString().trim(),
    }
    try {
      if (editingEvent) await updateEvent(editingEvent.id, eventDetails)
      else await addEvent(eventDetails)
      setShowForm(false)
      setMessage(editingEvent ? 'Event details updated.' : 'Event added to the team calendar.')
      setEditingEvent(null)
    } catch (err) {
      setFormError(err.message || 'Failed to save event.')
    } finally {
      setSaving(false)
    }
  }

  const removeEvent = async () => {
    if (!editingEvent) return
    setFormError('')
    setSaving(true)
    try {
      await deleteEvent(editingEvent.id)
      setShowForm(false)
      setEditingEvent(null)
      setMessage('Event deleted from the team calendar.')
    } catch (err) {
      setFormError(err.message || 'Failed to delete event.')
    } finally {
      setSaving(false)
    }
  }

  const openCreate = () => { setEditingEvent(null); setFormError(''); setShowForm(true) }
  const closeForm = () => { setShowForm(false); setEditingEvent(null); setFormError('') }

  const nextEvents = visibleEvents.filter((event) => event.date >= TODAY_ISO)
  const calendarYear = calendarMonth.getFullYear()
  const calendarMonthIndex = calendarMonth.getMonth()
  const firstDayOffset = (new Date(calendarYear, calendarMonthIndex, 1).getDay() + 6) % 7
  const daysInMonth = new Date(calendarYear, calendarMonthIndex + 1, 0).getDate()
  const calendarDayCount = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7
  const calendarDays = Array.from({ length: calendarDayCount }, (_, index) => {
    const date = new Date(calendarYear, calendarMonthIndex, index - firstDayOffset + 1, 12)
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return { date, iso, currentMonth: date.getMonth() === calendarMonthIndex }
  })

  return (
    <>
      <div className="welcome-row"><div><span className="eyebrow">WHAT’S COMING UP</span><h1>Events</h1><p className="page-intro">Keep your squad in the loop and ready for race day.</p></div>{isCaptain && <button className="button button-primary" onClick={openCreate} type="button"><Icon name="plus" size={17} /> Add event</button>}</div>
      {error && <div className="form-error" role="alert">{error}</div>}
      {loading && <p className="page-intro">Loading upcoming events…</p>}
      {message && <div className="success-banner" role="status"><Icon name="check" size={16} />{message}<button aria-label="Dismiss message" onClick={() => setMessage('')} type="button"><Icon name="close" size={15} /></button></div>}
      <section className="event-summary"><div><span className="eyebrow">UP NEXT</span><strong>{nextEvents.length} <small>upcoming events</small></strong></div><span className="event-summary-divider" /><div><span className="eyebrow">NEXT COMPETITION</span><strong>{nextEvents.find((event) => event.category === 'Competition')?.title || 'Nothing scheduled yet'} <small>{nextEvents[0] ? `· ${new Date(`${nextEvents[0].date}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })}` : ''}</small></strong></div><span className="text-link"><Icon name="calendarDays" size={15} /> 2026 season</span></section>
      <div className="events-layout">
        <section className="events-main"><div className="panel-heading events-section-heading"><div><span className="eyebrow">TEAM CALENDAR</span><h2>Upcoming events</h2></div><select aria-label="Filter events by category" className="select-button select-native" onChange={(event) => setFilter(event.target.value)} value={filter}><option>All events</option><option>Competition</option><option>Training</option><option>Team event</option></select></div>
          {nextEvents.length ? nextEvents.map((event) => <EventCard canManage={isCaptain} event={event} key={event.id} onEdit={(selectedEvent) => { setEditingEvent(selectedEvent); setShowForm(true) }} />) : <div className="surface empty-panel"><Icon name="trophy" size={25} /><h3>No upcoming events</h3><p>{isCaptain ? 'Add your next competition or team session to the calendar.' : 'Your captains haven’t published upcoming events yet.'}</p></div>}
        </section>
        <aside className="surface calendar-card"><div className="calendar-heading"><div><span className="eyebrow">YOUR CALENDAR</span><h2>{calendarMonth.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h2></div><span className="calendar-controls"><button aria-label="Previous month" onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1, 12))} type="button">‹</button><button aria-label="Next month" onClick={() => setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1, 12))} type="button">›</button></span></div>
          <div className="mini-calendar"><div className="calendar-grid calendar-weekdays">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div><div className="calendar-grid">{calendarDays.map(({ date, iso, currentMonth }) => { const hasEvent = events.some((event) => event.date === iso); const isToday = iso === TODAY_ISO; return <span className={`${currentMonth ? '' : 'calendar-muted'}${isToday ? ' calendar-today' : ''}${hasEvent ? ' calendar-has-event' : ''}`} key={iso}>{date.getDate()}</span> })}</div></div>
          <div className="calendar-legend"><span><i className="legend-today" />Today</span><span><i className="legend-event" />Event</span></div>
          <div className="calendar-next"><span className="mini-event-date">{nextEvents[0] ? new Date(`${nextEvents[0].date}T12:00:00`).getDate() : '—'}</span><span><strong>{nextEvents[0]?.title || 'No events scheduled'}</strong><small>{nextEvents[0] ? new Date(`${nextEvents[0].date}T12:00:00`).toLocaleDateString('en', { weekday: 'long' }) : 'Check back soon'}</small></span><Icon name="chevron" size={16} /></div>
        </aside>
      </div>
      {showForm && <Modal eyebrow="TEAM CALENDAR" onClose={closeForm} title={editingEvent ? 'Manage event' : 'Add an event'}><p className="modal-copy">Share the next competition or team session with your athletes.</p><form className="invite-form" onSubmit={createEvent}>{formError && <div className="form-error" role="alert">{formError}</div>}<label>Event name<input autoFocus defaultValue={editingEvent?.title || ''} maxLength="70" name="title" placeholder="e.g. Regional championships" required /></label><div className="form-row"><label>Category<select defaultValue={editingEvent?.category || 'Competition'} name="category"><option>Competition</option><option>Training</option><option>Team event</option><option>Trials</option></select></label><label>Date<input defaultValue={editingEvent?.date || ''} name="date" required type="date" /></label></div><label>Time<input defaultValue={editingEvent?.time || '09:00'} name="time" required type="time" /></label><label>Location<input defaultValue={editingEvent?.place || ''} maxLength="100" name="place" placeholder="Venue or track name" required /></label><label>Description<textarea defaultValue={editingEvent?.description || ''} maxLength="240" name="description" placeholder="What should your team know?" required rows="3" /></label><button className="button button-primary invite-submit" disabled={saving} type="submit"><Icon name="check" size={16} />{saving ? 'Saving…' : editingEvent ? 'Save changes' : 'Add to calendar'}</button>{editingEvent && <button className="button" disabled={saving} onClick={removeEvent} style={{ marginTop: '0.5rem' }} type="button">Delete event</button>}</form></Modal>}
    </>
  )
}

export default Events
