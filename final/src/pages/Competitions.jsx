// Competition dashboard: your campus rank, the leaderboard, and competitions you can join.
import {useEffect, useState} from 'react'
import {api} from '../api'
import {useAuth} from '../AuthContext'
import {formatDate, daysLeft, levelFor, competitionPhase} from '../helpers'

export default function Competitions() {
  const {profile, showMessage} = useAuth()
  const [leaderboard, setLeaderboard] = useState([])
  const [competitions, setCompetitions] = useState([])
  const [joinedIds, setJoinedIds] = useState([])
  const [standings, setStandings] = useState([])
  const [ledger, setLedger] = useState([])
  const [branchFilter, setBranchFilter] = useState('All')
  const [loading, setLoading] = useState(true)

  async function loadData() {
    try {
      const data = await api('/competitions/overview')   // one request gets everything this page needs
      setLeaderboard(data.leaderboard)
      setCompetitions(data.competitions)
      setJoinedIds(data.joinedIds)
      setStandings(data.standings)
      setLedger(data.ledger)
    } catch (error) {
      showMessage(error.message)
    }
    setLoading(false)
  }
  useEffect(() => { loadData() }, [])

  async function join(competitionId) {
    try {
      await api('/competitions/' + competitionId + '/join', 'POST')
      showMessage('You have joined this competition.')
    } catch (error) {
      showMessage(error.message)
    }
    loadData()
  }

  if (loading) return <p className="empty">Loading...</p>

  const myRow = leaderboard.find(row => row.student_id === profile.id)

  // When a branch is chosen we show the rank inside that branch
  function rankOf(row) {
    return branchFilter === 'All' ? row.campus_rank : row.branch_rank
  }
  const rows = leaderboard.filter(row => branchFilter === 'All' || row.branch === branchFilter)
  rows.sort((a, b) => rankOf(a) - rankOf(b))
  const top10 = rows.slice(0, 10)
  const meInTop10 = top10.some(row => row.student_id === profile.id)
  const showMyRowSeparately = myRow && !meInTop10 && (branchFilter === 'All' || myRow.branch === branchFilter)
  const branches = [...new Set(leaderboard.map(row => row.branch).filter(b => b))]
  const myPoints = myRow ? myRow.points : 0

  return (
    <>
      <h1 style={{fontSize: 32, marginBottom: 18}}>Competitions and rankings</h1>
      <div className="stats">
        <div><b>{myRow ? '#' + myRow.campus_rank : '-'}</b><span>Campus rank of {leaderboard.length}</span></div>
        <div><b>{myRow ? '#' + myRow.branch_rank : '-'}</b><span>Rank in {profile.branch || 'your branch'}</span></div>
        <div><b>{myPoints}</b><span>Points</span></div>
        <div><b>{levelFor(myPoints)}</b><span>Level</span></div>
        <div><b>{joinedIds.length}</b><span>Competitions joined</span></div>
      </div>

      <div className="grid2" style={{marginTop: 32}}>
        <div>
          <div className="inline" style={{justifyContent: 'space-between', marginBottom: 12}}>
            <h2 style={{margin: 0}}>Campus leaderboard</h2>
            <select value={branchFilter} onChange={e => setBranchFilter(e.target.value)}>
              <option value="All">All branches</option>
              {branches.map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div className="tbl">
            <table>
              <thead><tr><th>Rank</th><th>Student</th><th>Branch</th><th>Points</th></tr></thead>
              <tbody>
                {top10.map(row => (
                  <tr key={row.student_id} className={row.student_id === profile.id ? 'me' : ''}>
                    <td>{rankOf(row)}</td>
                    <td>{row.full_name || 'Student'}{row.student_id === profile.id && ' (you)'}</td>
                    <td>{row.branch}</td>
                    <td>{row.points}</td>
                  </tr>
                ))}
                {showMyRowSeparately && (
                  <tr className="me">
                    <td>{rankOf(myRow)}</td><td>{myRow.full_name} (you)</td><td>{myRow.branch}</td><td>{myRow.points}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="note">Points: 5 for applying, 20 when shortlisted, 50 when selected, plus points the admin awards for competition results.</p>
        </div>
        <div className="panel">
          <h3>Your recent points</h3>
          {ledger.length === 0 && <p className="meta">No points yet. Apply to an opportunity or join a competition.</p>}
          {ledger.map(item => (
            <div className="mini" key={item.id}><span>{item.reason}</span><b>+{item.points}</b></div>
          ))}
        </div>
      </div>

      <section>
        <h2>Competitions</h2>
        <div className="list">
          {competitions.map(c => {
            const joined = joinedIds.includes(c.id)
            const ended = daysLeft(c.ends_on) < 0
            const topThree = standings.filter(s => s.competition_id === c.id).slice(0, 3)
            return (
              <div className="row" key={c.id}>
                <div>
                  <h3>{c.title}</h3>
                  <div className="meta">{formatDate(c.starts_on)} to {formatDate(c.ends_on)} - {competitionPhase(c)}</div>
                  <p style={{marginTop: 6}}>{c.description}</p>
                  <div className="tags">
                    {topThree.map(s => <span className="tag" key={s.student_id}>{s.place}. {s.full_name} ({s.points})</span>)}
                  </div>
                </div>
                <div className="side">
                  <button className="btn sm" disabled={joined || ended} onClick={() => join(c.id)}>
                    {joined ? 'Joined' : 'Join'}
                  </button>
                </div>
              </div>
            )
          })}
          {competitions.length === 0 && <div className="empty">No competitions yet. The admin will add them here.</div>}
        </div>
      </section>
    </>
  )
}
