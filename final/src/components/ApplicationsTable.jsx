// A table of applications. With showHistory, each row can open its status timeline.
import {useState} from 'react'
import {Link} from 'react-router-dom'
import {formatDate} from '../helpers'

export default function ApplicationsTable({applications, showHistory}) {
  const [openId, setOpenId] = useState(null)   // which application's history is open

  if (applications.length === 0) {
    return <div className="empty">No applications in this view yet. Open an opportunity and choose Apply now.</div>
  }

  return (
    <div className="tbl">
      <table>
        <thead>
          <tr><th>Opportunity</th><th>Applied</th><th>Status</th><th>Deadline</th></tr>
        </thead>
        <tbody>
          {applications.map(app => {
            const isOpen = openId === app.id
            const history = [...app.application_history]
            history.sort((a, b) => new Date(a.changed_at) - new Date(b.changed_at))
            return (
              <tr key={app.id}>
                <td>
                  <Link to={'/opp/' + app.opportunity_id}>{app.opportunities.title}</Link>
                  <div className="meta">{app.opportunities.org_name}</div>
                  {showHistory && (
                    <button className="link" onClick={() => setOpenId(isOpen ? null : app.id)}>
                      {isOpen ? 'Hide history' : 'View history'}
                    </button>
                  )}
                  {showHistory && isOpen && (
                    <ul className="tl">
                      {history.map((h, index) => (
                        <li key={index}>{h.status}<div className="meta">{formatDate(h.changed_at)}</div></li>
                      ))}
                    </ul>
                  )}
                </td>
                <td>{formatDate(app.created_at)}</td>
                <td><span className={'badge s-' + app.status.replace(' ', '-')}>{app.status}</span></td>
                <td>{formatDate(app.opportunities.deadline)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
