import Icon from './Icon.jsx'

function StatCard({ label, value, detail, icon, change, tone = 'green' }) {
  return (
    <article className="metric-card">
      <div className="metric-card-top">
        <span className={`metric-icon metric-icon-${tone}`}><Icon name={icon} size={19} /></span>
        {change && <span className="metric-change"><Icon name="arrowUp" size={13} />{change}</span>}
      </div>
      <p className="metric-label">{label}</p>
      <div className="metric-value">{value}</div>
      {detail && <p className="metric-note">{detail}</p>}
    </article>
  )
}

export default StatCard
