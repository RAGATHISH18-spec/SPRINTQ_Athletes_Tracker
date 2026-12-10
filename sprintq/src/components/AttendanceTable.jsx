import Avatar from './Avatar.jsx'

const statuses = ['Not marked', 'Present', 'Absent', 'Late']

function AttendanceTable({ records, editable = false, onStatusChange }) {
  return (
    <div className="roster-table-wrap">
      <table className="data-table attendance-table">
        <thead><tr><th>ATHLETE</th><th>TRAINING GROUP</th><th>CHECK-IN</th><th>STATUS</th>{editable && <th />}</tr></thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td><div className="athlete-cell"><Avatar color={record.color} initials={record.initials} /><strong>{record.name}</strong></div></td>
              <td>{record.group}</td><td>{record.time}</td>
              <td><span className={`status-pill ${record.status === 'Present' ? 'status-positive' : record.status === 'Late' ? 'status-warning' : record.status === 'Not marked' ? 'status-muted' : 'status-negative'}`}><i />{record.status}</span></td>
              {editable && <td><label className="attendance-select-label"><span className="sr-only">Attendance for {record.name}</span><select aria-label={`Attendance for ${record.name}`} className="attendance-select" onChange={(event) => onStatusChange(record.id, event.target.value)} value={record.status}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></td>}
            </tr>
          ))}
        </tbody>
      </table>
      {records.length === 0 && <p className="empty-state">No attendance records for this date.</p>}
    </div>
  )
}

export default AttendanceTable
