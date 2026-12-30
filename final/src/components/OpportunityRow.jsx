// One opportunity shown as a row in a list. Used on the Opportunities page and the Dashboard.
import {Link} from 'react-router-dom'
import {matchScore, deadlineText} from '../helpers'

export default function OpportunityRow({opp, profile, saved, onToggleSave}) {
  const match = matchScore(opp, profile)
  const [dateText, dateClass] = deadlineText(opp.deadline)
  const mySkills = (profile.skills || []).map(s => s.toLowerCase())

  return (
    <div className="row">
      <div>
        <h3><Link to={'/opp/' + opp.id}>{opp.title}</Link></h3>
        <div className="meta">{opp.org_name} - {opp.type} - {opp.mode}, {opp.location}</div>
        <div className="tags">
          {opp.skills.length === 0 && <span className="tag">No specific skills required</span>}
          {opp.skills.map(skill => (
            <span key={skill} className={mySkills.includes(skill.toLowerCase()) ? 'tag y' : 'tag'}>{skill}</span>
          ))}
        </div>
      </div>
      <div className="side">
        <div className="match">
          {match ? match.percent + '%' : 'Match unavailable'}
          <small>{match ? 'skill match' : 'no required skills listed'}</small>
        </div>
        {match && <div className="bar2"><i style={{width: match.percent + '%'}}></i></div>}
        <span className={'dl ' + dateClass}>{dateText}</span>
        {onToggleSave && (
          <button className="link" onClick={() => onToggleSave(opp.id)}>{saved ? 'Remove from saved' : 'Save'}</button>
        )}
      </div>
    </div>
  )
}
