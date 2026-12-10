import Avatar from './Avatar.jsx'
import formatTime from '../utils/formatTime.js'

function TimeTrialTable({ records }) {
  return (
    <div className="roster-table-wrap">
      <table className="data-table trials-table">
        <thead><tr><th>ATHLETE</th><th>EVENT</th><th>DATE</th><th>TIME</th><th>VS. LAST TRIAL</th></tr></thead>
        <tbody>{records.map((record) => (
          <tr key={record.id}>
            <td><div className="athlete-cell"><Avatar color={record.color} initials={record.initials} /><strong>{record.name}</strong></div></td>
            <td>{record.event}</td><td>{new Date(`${record.date}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</td>
            <td className="strong-cell trial-time">{formatTime(record.time, record.event)}</td>
            <td><span className={improved(record) ? 'time-improved' : 'time-regressed'}>{record.change > 0 ? '+' : ''}{record.change.toFixed(2)}{record.event === 'Long Jump' || record.event === 'High Jump' ? 'm' : 's'}</span></td>
          </tr>
        ))}</tbody>
      </table>
      {records.length === 0 && <p className="empty-state">No time-trial results have been recorded yet.</p>}
    </div>
  )
}

function improved(record) {
  const isJump = record.event === 'Long Jump' || record.event === 'High Jump'
  return isJump ? record.change >= 0 : record.change <= 0
}

export default TimeTrialTable
