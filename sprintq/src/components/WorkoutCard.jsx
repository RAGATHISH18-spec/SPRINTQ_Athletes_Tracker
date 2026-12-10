import Icon from './Icon.jsx'

function WorkoutCard({ workout, canManage = false, onEdit }) {
  return (
    <article className="surface workout-card">
      <div className={`workout-card-accent indicator-${workout.color || 'green'}`} />
      <div className="workout-card-content">
        <div className="workout-card-top"><span className="workout-category">{workout.category}</span><span className="workout-date-label">{new Date(`${workout.date}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span></div>
        <h3>{workout.title}</h3><p>{workout.description}</p>
        <div className="workout-meta"><span><Icon name="clock" size={14} />{workout.duration}</span><span><Icon name="users" size={14} />{workout.group}</span></div>
        {canManage && <button className="workout-edit-link" onClick={() => onEdit(workout)} type="button"><Icon name="more" size={17} /> Manage</button>}
        {!canManage && <details className="workout-instructions"><summary>View training instructions</summary><p>{workout.instructions}</p></details>}
      </div>
    </article>
  )
}

export default WorkoutCard
