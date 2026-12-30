// Student home: numbers, recommended opportunities, profile completion, recent applications.
import {useEffect, useState} from 'react'
import {Link} from 'react-router-dom'
import {api} from '../api'
import {useAuth} from '../AuthContext'
import {daysLeft, matchScore} from '../helpers'
import OpportunityRow from '../components/OpportunityRow'
import ApplicationsTable from '../components/ApplicationsTable'

export default function Dashboard() {
  const {profile, showMessage} = useAuth()
  const [applications, setApplications] = useState([])
  const [opportunities, setOpportunities] = useState([])
  const [myRank, setMyRank] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadData() {
    try {
      setApplications(await api('/applications/mine'))
      setOpportunities(await api('/opportunities'))
      const board = await api('/leaderboard')
      setMyRank(board.find(row => row.student_id === profile.id) || null)
    } catch (error) {
      showMessage(error.message)
    }
    setLoading(false)
  }
  useEffect(() => { loadData() }, [])

  if (loading) return <p className="empty">Loading...</p>

  function count(status) {
    return applications.filter(a => a.status === status).length
  }

  // Recommended = open, not yet applied to, has a match score; best three
  const appliedIds = applications.map(a => a.opportunity_id)
  const recommended = opportunities.filter(opp =>
    daysLeft(opp.deadline) >= 0 && !appliedIds.includes(opp.id) && matchScore(opp, profile) !== null)
  recommended.sort((a, b) => matchScore(b, profile).percent - matchScore(a, profile).percent)
  const topThree = recommended.slice(0, 3)

  // Profile completion: 4 checks
  const checks = [
    {label: 'Add your branch', done: Boolean(profile.branch)},
    {label: 'Add at least 5 skills', done: profile.skills.length >= 5},
    {label: 'Choose your interests', done: profile.interests.length > 0},
    {label: 'Add your GitHub profile', done: Boolean(profile.github)}
  ]
  const doneCount = checks.filter(c => c.done).length
  const percent = Math.round((doneCount / checks.length) * 100)

  return (
    <>
      <h1 style={{fontSize: 32, marginBottom: 20}}>Welcome back, {profile.full_name.split(' ')[0] || 'student'}</h1>
      <div className="stats">
        <div><b>{applications.length}</b><span>Applications</span></div>
        <div><b>{count('Applied') + count('Under Review')}</b><span>Pending</span></div>
        <div><b>{count('Shortlisted')}</b><span>Shortlisted</span></div>
        <div><b>{count('Selected')}</b><span>Selected</span></div>
        <div><b>{myRank ? '#' + myRank.campus_rank : '-'}</b><span>Campus rank</span></div>
      </div>

      <div className="grid2" style={{marginTop: 32}}>
        <div>
          <h2>Recommended for you</h2>
          <div className="list">
            {topThree.map(opp => <OpportunityRow key={opp.id} opp={opp} profile={profile} />)}
            {topThree.length === 0 && <div className="empty">Nothing to recommend yet. Add skills and interests on your profile.</div>}
          </div>
        </div>
        <div className="panel">
          <h3>Profile {percent}% complete</h3>
          <div className="pbar"><i style={{width: percent + '%'}}></i></div>
          <ul className="plain">
            {checks.filter(c => !c.done).map(c => <li key={c.label}>{c.label}</li>)}
          </ul>
          <Link className="link" to="/profile">Edit profile</Link>
        </div>
      </div>

      <section>
        <h2>Recent applications</h2>
        <ApplicationsTable applications={applications.slice(0, 3)} showHistory={false} />
      </section>
    </>
  )
}
