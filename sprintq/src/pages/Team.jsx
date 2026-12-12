import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import AthleteCard from '../components/AthleteCard.jsx'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAppData } from '../hooks/useAppData.js'

const eventFilters = ['All events', '100m', '200m', '400m', '800m', '1500m', 'Long Jump', 'High Jump', 'Hurdles']

function Team() {
  const { user } = useAuth()
  const { athletes: storedAthletes, addAthlete, updateAthlete, loading, error } = useAppData()
  const { searchTerm, setSearchTerm } = useOutletContext()
  const [eventFilter, setEventFilter] = useState('All events')
  const [editingAthlete, setEditingAthlete] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const isCaptain = user.role === 'Captain'
  const athletes = useMemo(
    () => storedAthletes.some((athlete) => athlete.id === user.id) ? storedAthletes : [user, ...storedAthletes],
    [storedAthletes, user],
  )
  const visibleAthletes = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return athletes.filter((athlete) => {
      const matchesName = !term || `${athlete.name} ${athlete.event} ${athlete.role}`.toLowerCase().includes(term)
      const matchesEvent = eventFilter === 'All events'
        || (eventFilter === 'Hurdles' ? athlete.event.toLowerCase().includes('hurdles') : athlete.event.toLowerCase() === eventFilter.toLowerCase())
      return matchesName && matchesEvent
    })
  }, [athletes, eventFilter, searchTerm])

  const saveAthlete = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = form.get('name').toString().trim()
    const email = form.get('email').toString().trim()
    const year = form.get('year').toString()
    if (athletes.some((athlete) => athlete.email.toLowerCase() === email.toLowerCase() && athlete.id !== editingAthlete?.id)) {
      setFormError('A team member already uses this email address.')
      return
    }
    setFormError('')
    setSaving(true)
    const details = {
      name,
      email,
      event: form.get('event').toString(),
      yearOfStudy: year,
      role: form.get('role').toString(),
      group: form.get('group').toString(),
      color: editingAthlete?.color || 'mint',
    }
    try {
      if (editingAthlete) await updateAthlete(editingAthlete.id, details)
      else await addAthlete(details)
      setShowForm(false)
      setEditingAthlete(null)
      setMessage(editingAthlete ? 'Athlete profile updated.' : 'Athlete added to the team.')
    } catch (err) {
      setFormError(err.message || 'Failed to save athlete details.')
    } finally {
      setSaving(false)
    }
  }

  const openAdd = () => {
    setEditingAthlete(null)
    setFormError('')
    setShowForm(true)
  }
  const openEdit = (athlete) => {
    setEditingAthlete(athlete)
    setFormError('')
    setShowForm(true)
  }

  return (
    <>
      <div className="welcome-row"><div><span className="eyebrow">YOUR PEOPLE, YOUR PROGRESS</span><h1>Team</h1><p className="page-intro">{isCaptain ? 'Your athletes and captains, all in one place.' : 'Get to know everyone who makes your team.'}</p></div>{isCaptain && <button className="button button-primary" onClick={openAdd} type="button"><Icon name="userPlus" size={17} /> Add athlete</button>}</div>
      {error && <div className="form-error" role="alert">{error}</div>}
      {loading && <p className="page-intro">Loading team directory…</p>}
      {message && <div className="success-banner" role="status"><Icon name="check" size={16} />{message}<button aria-label="Dismiss message" onClick={() => setMessage('')} type="button"><Icon name="close" size={15} /></button></div>}
      <section className="team-summary"><div className="team-summary-count"><strong>{athletes.length}</strong><span>athletes and captains</span></div><span className="team-summary-divider" /><div className="team-group-chip"><span className="group-dot group-senior" /><span><strong>{athletes.filter((athlete) => athlete.role === 'Captain').length}</strong> Captains</span></div><div className="team-group-chip"><span className="group-dot group-u18" /><span><strong>{athletes.filter((athlete) => athlete.group === 'U18').length}</strong> U18</span></div><div className="team-group-chip"><span className="group-dot group-development" /><span><strong>{athletes.filter((athlete) => athlete.group === 'Development').length}</strong> Development</span></div></section>
      <section className="team-directory">
        <div className="panel-heading team-directory-heading"><div><span className="eyebrow">NORTHSIDE ATHLETICS CLUB</span><h2>Meet the team</h2></div><span className="team-count-label">{visibleAthletes.length} profiles</span></div>
        <div className="team-filters"><label className="search-field"><Icon name="search" size={17} /><input aria-label="Search athletes and captains" onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search name or event..." value={searchTerm} /></label><label className="team-event-filter"><Icon name="filter" size={15} /><select aria-label="Filter by athletic event" onChange={(event) => setEventFilter(event.target.value)} value={eventFilter}>{eventFilters.map((eventName) => <option key={eventName}>{eventName}</option>)}</select></label></div>
        {visibleAthletes.length ? <div className="athlete-card-grid">{visibleAthletes.map((athlete) => <AthleteCard athlete={athlete} canManage={isCaptain} key={athlete.id} onEdit={openEdit} />)}</div> : <div className="surface empty-panel"><Icon name="users" size={25} /><h3>No matching teammates</h3><p>Try a different name or athletic event.</p><button className="text-link" onClick={() => { setSearchTerm(''); setEventFilter('All events') }} type="button">Clear filters</button></div>}
      </section>
      {showForm && <Modal eyebrow="TEAM ROSTER" onClose={() => { setShowForm(false); setEditingAthlete(null); setFormError('') }} title={editingAthlete ? 'Edit athlete profile' : 'Add an athlete'}><p className="modal-copy">{editingAthlete ? 'Update your teammate’s information.' : 'Add a new athlete to the Northside roster.'}</p><form className="invite-form" onSubmit={saveAthlete}>{formError && <div className="form-error" role="alert">{formError}</div>}<label>Full name<input autoFocus defaultValue={editingAthlete?.name || ''} maxLength="70" name="name" placeholder="e.g. Alex Morgan" required /></label><label>Email address<input defaultValue={editingAthlete?.email || ''} name="email" placeholder="athlete@team.com" required type="email" /></label><div className="form-row"><label>Event<select defaultValue={editingAthlete?.event || '100m'} name="event">{eventFilters.slice(1).map((eventName) => <option key={eventName}>{eventName}</option>)}</select></label><label>Year of study<select defaultValue={editingAthlete?.year || '1st year'} name="year">{['1st year', '2nd year', '3rd year', '4th year'].map((year) => <option key={year}>{year}</option>)}</select></label></div><div className="form-row"><label>Role<select defaultValue={editingAthlete?.role || 'Athlete'} name="role"><option>Athlete</option><option>Captain</option></select></label><label>Training group<select defaultValue={editingAthlete?.group || 'Senior'} name="group"><option>Senior</option><option>U18</option><option>Development</option></select></label></div><button className="button button-primary invite-submit" disabled={saving} type="submit"><Icon name="check" size={16} />{saving ? 'Saving…' : editingAthlete ? 'Save changes' : 'Add to team'}</button></form></Modal>}
    </>
  )
}

export default Team
