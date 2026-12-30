// All of the student's applications, with a status filter and history.
import {useEffect, useState} from 'react'
import {api} from '../api'
import {useAuth} from '../AuthContext'
import {STATUSES} from '../helpers'
import ApplicationsTable from '../components/ApplicationsTable'

export default function MyApplications() {
  const {showMessage} = useAuth()
  const [applications, setApplications] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        setApplications(await api('/applications/mine'))
      } catch (error) {
        showMessage(error.message)
      }
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) return <p className="empty">Loading...</p>

  const shown = applications.filter(a => filter === 'All' || a.status === filter)

  return (
    <>
      <h1 style={{fontSize: 32, marginBottom: 18}}>My applications</h1>
      <div className="tabs">
        {['All', ...STATUSES].map(s => (
          <button key={s} className={filter === s ? 'on' : ''} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>
      <ApplicationsTable applications={shown} showHistory={true} />
    </>
  )
}
