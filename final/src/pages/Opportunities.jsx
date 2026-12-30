// List of all approved opportunities with search, filter, sort and save.
import {useEffect, useState} from 'react'
import {api} from '../api'
import {useAuth} from '../AuthContext'
import {daysLeft, matchScore} from '../helpers'
import OpportunityRow from '../components/OpportunityRow'

export default function Opportunities() {
  const {profile, showMessage} = useAuth()
  const [opportunities, setOpportunities] = useState([])
  const [savedIds, setSavedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')
  const [sortBy, setSortBy] = useState('deadline')

  // Get data from the server
  async function loadData() {
    try {
      setOpportunities(await api('/opportunities'))
      setSavedIds(await api('/bookmarks'))
    } catch (error) {
      showMessage(error.message)
    }
    setLoading(false)
  }
  useEffect(() => { loadData() }, [])

  async function toggleSave(id) {
    await api('/bookmarks/' + id, 'POST')
    loadData()
  }

  function percentOf(opp) {
    const match = matchScore(opp, profile)
    return match ? match.percent : -1
  }

  if (loading) return <p className="empty">Loading...</p>

  // Step 1: keep only the opportunities that fit the search and the type filter
  const shown = opportunities.filter(opp => {
    const text = (opp.title + ' ' + opp.org_name + ' ' + opp.description + ' ' + opp.domain + ' ' + opp.skills.join(' ')).toLowerCase()
    const searchOk = text.includes(search.toLowerCase())
    const typeOk = type === 'All' || opp.type === type
    return searchOk && typeOk
  })

  // Step 2: sort them
  shown.sort((a, b) => {
    if (sortBy === 'match') return percentOf(b) - percentOf(a)
    const aClosed = daysLeft(a.deadline) < 0
    const bClosed = daysLeft(b.deadline) < 0
    if (aClosed !== bClosed) return aClosed ? 1 : -1    // closed ones go last
    return daysLeft(a.deadline) - daysLeft(b.deadline)
  })

  const allTypes = [...new Set(opportunities.map(opp => opp.type))]   // Set removes duplicates

  return (
    <>
      <h1 style={{fontSize: 32, marginBottom: 18}}>Opportunities</h1>
      <div className="tools">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title, organization or skill" />
        <select value={type} onChange={e => setType(e.target.value)}>
          <option value="All">All types</option>
          {allTypes.map(t => <option key={t}>{t}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="deadline">Deadline soonest</option>
          <option value="match">Highest match</option>
        </select>
      </div>
      <p className="meta" style={{margin: '8px 0 10px'}}>{shown.length} result(s)</p>
      <div className="list">
        {shown.map(opp => (
          <OpportunityRow key={opp.id} opp={opp} profile={profile}
            saved={savedIds.includes(opp.id)} onToggleSave={toggleSave} />
        ))}
        {shown.length === 0 && <div className="empty">No opportunities match these filters.</div>}
      </div>
    </>
  )
}
