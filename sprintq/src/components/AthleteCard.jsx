import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'

function AthleteCard({ athlete, canManage = false, onEdit }) {
  return (
    <article className="surface athlete-profile-card">
      <div className="athlete-card-top">
        <Avatar color={athlete.color} initials={athlete.initials} size="large" />
        <span className={`role-chip ${athlete.role === 'Captain' ? 'role-chip-captain' : ''}`}>{athlete.role}</span>
      </div>
      <h3>{athlete.name}</h3>
      <p className="athlete-event"><Icon name="activity" size={14} />{athlete.event}</p>
      <div className="athlete-card-meta"><span>{athlete.year}</span><span>{athlete.group} squad</span></div>
      {canManage
        ? <button className="athlete-card-link" onClick={() => onEdit(athlete)} type="button">Edit athlete <Icon name="arrowRight" size={14} /></button>
        : <a className="athlete-card-link" href={`mailto:${athlete.email}`}>Contact athlete <Icon name="arrowRight" size={14} /></a>}
    </article>
  )
}

export default AthleteCard
