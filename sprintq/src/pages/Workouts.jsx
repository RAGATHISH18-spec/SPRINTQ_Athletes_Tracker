import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import WorkoutCard from '../components/WorkoutCard.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAppData } from '../hooks/useAppData.js'
import { TODAY_ISO } from '../utils/today.js'

const categories = ['100m', '200m', '400m', '800m', '1500m', 'Long Jump', 'High Jump', 'Hurdles', 'All events']

function Workouts() {
  const { user } = useAuth()
  const { workouts, addWorkout, updateWorkout, deleteWorkout, loading, error } = useAppData()
  const isCaptain = user.role === 'Captain'
  const [showForm, setShowForm] = useState(false)
  const [editingWorkout, setEditingWorkout] = useState(null)
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const visibleWorkouts = isCaptain ? workouts : workouts.filter((workout) => workout.category === user.event || workout.category === 'All events')

  const saveWorkout = async (event) => {
    event.preventDefault()
    setFormError('')
    setSaving(true)
    const form = new FormData(event.currentTarget)
    const workout = {
      title: form.get('title').toString().trim(),
      description: form.get('description').toString().trim(),
      category: form.get('category').toString(),
      date: form.get('date').toString(),
      instructions: form.get('instructions').toString().trim(),
      group: form.get('group').toString().trim() || 'All squads',
      location: 'Track 1',
      duration: '60 min',
      color: 'green',
      published: true,
    }
    try {
      if (editingWorkout) await updateWorkout(editingWorkout.id, workout)
      else await addWorkout(workout)
      setShowForm(false)
      setMessage(editingWorkout ? 'Workout updated for your squad.' : 'Workout published to your squad.')
      setEditingWorkout(null)
    } catch (err) {
      setFormError(err.message || 'Failed to save workout.')
    } finally {
      setSaving(false)
    }
  }

  const removeWorkout = async () => {
    if (!editingWorkout) return
    setFormError('')
    setSaving(true)
    try {
      await deleteWorkout(editingWorkout.id)
      setShowForm(false)
      setEditingWorkout(null)
      setMessage('Workout deleted.')
    } catch (err) {
      setFormError(err.message || 'Failed to delete workout.')
    } finally {
      setSaving(false)
    }
  }

  const openCreate = () => { setEditingWorkout(null); setFormError(''); setShowForm(true) }
  const closeForm = () => { setShowForm(false); setEditingWorkout(null); setFormError('') }

  return (
    <>
      <div className="welcome-row"><div><span className="eyebrow">{isCaptain ? 'PLAN YOUR WEEK' : 'TRAIN WITH PURPOSE'}</span><h1>{isCaptain ? 'Workouts' : 'My workouts'}</h1><p className="page-intro">{isCaptain ? 'Build consistency, one session at a time.' : `Training sessions selected for your ${user.event} event.`}</p></div>{isCaptain && <button className="button button-primary" onClick={openCreate} type="button"><Icon name="plus" size={17} /> Create workout</button>}</div>
      {error && <div className="form-error" role="alert">{error}</div>}
      {loading && <p className="page-intro">Loading workouts…</p>}
      {message && <div className="success-banner" role="status"><Icon name="check" size={16} />{message}<button aria-label="Dismiss message" onClick={() => setMessage('')} type="button"><Icon name="close" size={15} /></button></div>}
      <section className="workout-summary-grid">
        <article className="workout-feature surface"><div className="workout-feature-top"><span className="feature-mark"><Icon name="dumbbell" size={21} /></span><span className="feature-kicker">{isCaptain ? 'WEEK 32 · DEC 8—14' : `${user.event.toUpperCase()} TRAINING PLAN`}</span></div><h2>{isCaptain ? <>Build speed.<br />Stay race-ready.</> : <>Small gains.<br />Big finishes.</>}</h2><p>{isCaptain ? `${workouts.length} workouts planned for your team. Keep athletes focused and ready for race day.` : `${visibleWorkouts.length} published sessions are ready for you this week.`}</p><div className="workout-progress"><span><i style={{ width: `${Math.min(visibleWorkouts.length * 18, 88)}%` }} /></span><strong>{Math.min(visibleWorkouts.length * 18, 88)}%</strong></div><div className="workout-feature-foot"><span>Plan progress</span><span>{visibleWorkouts.length} sessions</span></div></article>
        <article className="surface focus-card"><span className="eyebrow">TRAINING NOTE</span><h2>{isCaptain ? 'Consistency wins seasons.' : 'Focus on your form.'}</h2><p>{isCaptain ? 'Keep the right balance between speed, endurance, strength and recovery for every event group.' : 'Quality reps and generous recovery build speed you can carry through the finish.'}</p><div className="focus-tags"><span>{isCaptain ? 'All squads' : user.event}</span><span>2026 season</span><span>Weekly plan</span></div><div className="focus-note"><span className="captain-initials">{user.initials}</span><span><strong>{isCaptain ? 'Captain’s note' : 'Team reminder'}</strong><small>Recovery is part of the workout. Hydrate and reset.</small></span></div></article>
      </section>
      <section className="workouts-section"><div className="panel-heading schedule-heading"><div><span className="eyebrow">{isCaptain ? 'PUBLISHED TO YOUR SQUAD' : 'ASSIGNED TO YOU'}</span><h2>{isCaptain ? 'Training plan' : 'Your sessions'}</h2></div><span className="workout-count">{visibleWorkouts.length} sessions</span></div>{visibleWorkouts.length ? <div className="workout-cards-grid">{visibleWorkouts.map((workout) => <WorkoutCard canManage={isCaptain} key={workout.id} onEdit={(selectedWorkout) => { setEditingWorkout(selectedWorkout); setShowForm(true) }} workout={workout} />)}</div> : <div className="surface empty-panel"><Icon name="dumbbell" size={25} /><h3>No workouts yet</h3><p>Your captain hasn’t published a workout for this event.</p></div>}</section>
      {showForm && <Modal eyebrow="TRAINING PLAN" onClose={closeForm} title={editingWorkout ? 'Edit workout' : 'Create a workout'}><p className="modal-copy">Publish clear training instructions for your squad.</p><form className="invite-form" onSubmit={saveWorkout}>{formError && <div className="form-error" role="alert">{formError}</div>}<label>Workout title<input autoFocus defaultValue={editingWorkout?.title || ''} maxLength="70" name="title" placeholder="e.g. Speed endurance" required /></label><label>Description<textarea defaultValue={editingWorkout?.description || ''} maxLength="220" name="description" placeholder="What should athletes focus on?" required rows="2" /></label><div className="form-row"><label>Target event<select defaultValue={editingWorkout?.category || 'All events'} name="category">{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Workout date<input defaultValue={editingWorkout?.date || TODAY_ISO} name="date" required type="date" /></label></div><label>Training instructions<textarea defaultValue={editingWorkout?.instructions || ''} maxLength="300" name="instructions" placeholder="Sets, reps, effort, recovery..." required rows="3" /></label><label>Training group<input defaultValue={editingWorkout?.group || ''} name="group" placeholder="e.g. Senior squad" /></label><button className="button button-primary invite-submit" disabled={saving} type="submit"><Icon name="check" size={16} />{saving ? 'Saving…' : editingWorkout ? 'Save changes' : 'Publish workout'}</button>{editingWorkout && <button className="button" disabled={saving} onClick={removeWorkout} style={{ marginTop: '0.5rem' }} type="button">Delete workout</button>}</form></Modal>}
    </>
  )
}

export default Workouts
