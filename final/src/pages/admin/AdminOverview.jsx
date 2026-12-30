// Admin tab 1: totals, applications by status, and recent admin actions.
import {useEffect, useState} from 'react'
import {api} from '../../api'
import {useAuth} from '../../AuthContext'
import {STATUSES, formatDate} from '../../helpers'

export default function AdminOverview() {
  const {showMessage} = useAuth()
  const [users, setUsers] = useState([])
  const [opportunities, setOpportunities] = useState([])
  const [applications, setApplications] = useState([])
  const [log, setLog] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api('/admin/stats')
        setUsers(data.users)
        setOpportunities(data.opportunities)
        setApplications(data.applications)
        setLog(data.log)
      } catch (error) {
        showMessage(error.message)
      }
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) return <p className="empty">Loading...</p>

  function countStatus(status) {
    return applications.filter(a => a.status === status).length
  }
  const biggest = Math.max(1, ...STATUSES.map(s => countStatus(s)))   // used to scale the bars

  return (
    <>
      <div className="stats">
        <div><b>{users.filter(u => u.role === 'student').length}</b><span>Students</span></div>
        <div><b>{opportunities.filter(o => o.status === 'approved').length}</b><span>Live opportunities</span></div>
        <div><b>{opportunities.filter(o => o.status === 'pending').length}</b><span>Awaiting approval</span></div>
        <div><b>{applications.length}</b><span>Applications</span></div>
        <div><b>{users.filter(u => !u.active).length}</b><span>Suspended users</span></div>
      </div>
      <div className="grid2" style={{marginTop: 32}}>
        <div className="panel">
          <h3>Applications by status</h3>
          <div className="bars">
            {STATUSES.map(s => (
              <div key={s}>
                <span>{s}</span>
                <i style={{width: (countStatus(s) / biggest) * 100 + '%', minWidth: 2}}></i>
                <b>{countStatus(s)}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h3>Recent admin actions</h3>
          {log.length === 0 && <p className="meta">No actions recorded yet.</p>}
          {log.map(item => (
            <div className="mini" key={item.id}>
              <span>{item.action}{item.detail ? ': ' + item.detail : ''}</span>
              <span className="meta">{formatDate(item.created_at)}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
