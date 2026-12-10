import Icon from './Icon.jsx'

function EventCard({ event, canManage = false, onEdit }) {
  const date = new Date(`${event.date}T12:00:00`)
  return (
    <article className="surface event-card">
      <div className={`event-date event-date-${event.color || 'green'}`}><strong>{date.getDate()}</strong><span>{date.toLocaleDateString('en', { month: 'short' }).toUpperCase()}</span></div>
      <div className="event-details">
        <div className="event-type">{event.category || event.type}</div><h3>{event.title}</h3>
        <p className="event-description">{event.description}</p>
        <div className="event-meta"><span><Icon name="clock" size={14} />{event.time}</span><span><Icon name="pin" size={14} />{event.place}</span></div>
        {canManage && <button className="event-manage-link" onClick={() => onEdit(event)} type="button">Manage event <Icon name="arrowRight" size={13} /></button>}
      </div>
      <Icon className="event-arrow" name="arrowRight" size={17} />
    </article>
  )
}

export default EventCard
