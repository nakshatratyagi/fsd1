// Admin tab: see every application and change its status.
// Changing a status saves the history and gives the student points (shortlisted +20, selected +50).
import {useEffect, useState} from 'react'
import {api} from '../../api'
import {useAuth} from '../../AuthContext'
import {STATUSES, formatDate} from '../../helpers'

export default function AdminApplications() {
  const {showMessage} = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  async function loadData() {
    try {
      setApplications(await api('/admin/applications'))
    } catch (error) {
      showMessage(error.message)
    }
    setLoading(false)
  }
  useEffect(() => { loadData() }, [])

  async function changeStatus(app, newStatus) {
    try {
      await api('/admin/applications/' + app.id, 'PATCH', {status: newStatus})
      showMessage('Status updated.')
      loadData()
    } catch (error) {
      showMessage(error.message)
    }
  }

  if (loading) return <p className="empty">Loading...</p>
  if (applications.length === 0) return <div className="empty">No applications yet.</div>

  return (
    <div className="tbl">
      <table>
        <thead><tr><th>Student</th><th>Opportunity</th><th>Applied</th><th>Status</th></tr></thead>
        <tbody>
          {applications.map(app => (
            <tr key={app.id}>
              <td>{app.student}</td>
              <td>{app.opportunity}</td>
              <td>{formatDate(app.created_at)}</td>
              <td>
                <select value={app.status} onChange={e => changeStatus(app, e.target.value)}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
