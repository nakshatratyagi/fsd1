// One opportunity in full, with the match score and the Apply button.
import {useEffect, useState} from 'react'
import {Link, useParams} from 'react-router-dom'
import {api} from '../api'
import {useAuth} from '../AuthContext'
import {formatDate, deadlineText, daysLeft, matchScore} from '../helpers'

export default function OpportunityDetail() {
  const {id} = useParams()   // the id in the address, e.g. #/opp/64f...
  const {profile, showMessage} = useAuth()
  const [opp, setOpp] = useState(null)
  const [alreadyApplied, setAlreadyApplied] = useState(false)

  async function loadData() {
    try {
      setOpp(await api('/opportunities/' + id))
      const mine = await api('/applications/mine')
      setAlreadyApplied(mine.some(a => a.opportunity_id === id))
    } catch (error) {
      showMessage(error.message)
    }
  }
  useEffect(() => { loadData() }, [id])

  async function apply() {
    try {
      await api('/applications', 'POST', {opportunity_id: opp.id})
      showMessage('Application submitted. Track it under My applications.')
    } catch (error) {
      showMessage('Could not apply: ' + error.message)
    }
    loadData()
  }

  if (!opp) return <p className="empty">Loading...</p>

  const match = matchScore(opp, profile)
  const [dateText] = deadlineText(opp.deadline)
  const closed = daysLeft(opp.deadline) < 0

  let buttonText = 'Apply now'
  if (alreadyApplied) buttonText = 'Applied'
  else if (closed) buttonText = 'Closed'

  return (
    <>
      <Link to="/" className="link">Back to opportunities</Link>
      <div className="detail">
        <div>
          <h1 style={{fontSize: 32}}>{opp.title}</h1>
          <div className="meta" style={{fontSize: 16, margin: '4px 0 16px'}}>{opp.org_name}</div>
          <p>{opp.description}</p>
          <h3 style={{margin: '26px 0 10px'}}>Details</h3>
          <dl>
            <dt>Type</dt><dd>{opp.type}</dd>
            <dt>Mode</dt><dd>{opp.mode}, {opp.location}</dd>
            <dt>Pay or prize</dt><dd>{opp.pay}</dd>
            <dt>Eligibility</dt><dd>{opp.eligibility}</dd>
            <dt>Deadline</dt><dd>{formatDate(opp.deadline)} ({dateText.toLowerCase()})</dd>
          </dl>
        </div>
        <div className="panel">
          <h3>Your match</h3>
          {match ? (
            <>
              <div className="big">{match.percent}%</div>
              <div className="pbar"><i style={{width: match.percent + '%'}}></i></div>
              <p>You match {match.matched.length} of {opp.skills.length} required skills.</p>
              <div className="tags">
                {match.matched.map(s => <span key={s} className="tag y">Have: {s}</span>)}
                {match.missing.map(s => <span key={s} className="tag n">Missing: {s}</span>)}
              </div>
              <p className="note">Rule-based score: required skills up to 70, matching interest up to 20, GitHub link on your profile 10.</p>
            </>
          ) : (
            <p>Match unavailable. This opportunity lists no required skills.</p>
          )}
          <button className="btn" style={{marginTop: 16}} disabled={alreadyApplied || closed} onClick={apply}>
            {buttonText}
          </button>
        </div>
      </div>
    </>
  )
}
