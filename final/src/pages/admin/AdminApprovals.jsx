// Admin tab 2: approve or reject pending opportunities, or publish a new one directly.
import {useEffect, useState} from 'react'
import {api} from '../../api'
import {useAuth} from '../../AuthContext'
import {formatDate, splitList} from '../../helpers'

export default function AdminApprovals() {
  const {showMessage} = useAuth()
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({title: '', org_name: '', type: 'Internship', deadline: '', skills: ''})

  async function loadData() {
    try {
      setPending(await api('/admin/pending'))
    } catch (error) {
      showMessage(error.message)
    }
    setLoading(false)
  }
  useEffect(() => { loadData() }, [])

  function handleChange(event) {
    setForm({...form, [event.target.name]: event.target.value})
  }

  // newStatus is 'approved' or 'rejected'
  async function decide(opp, newStatus) {
    try {
      await api('/admin/opportunities/' + opp.id, 'PATCH', {status: newStatus})
      loadData()
    } catch (error) {
      showMessage(error.message)
    }
  }

  async function publish(event) {
    event.preventDefault()
    try {
      await api('/admin/opportunities', 'POST', {...form, skills: splitList(form.skills)})
      showMessage('Opportunity published.')
      setForm({...form, title: '', org_name: '', skills: ''})
    } catch (error) {
      showMessage(error.message)
    }
  }

  return (
    <>
      <h2>Waiting for approval</h2>
      {loading && <p className="empty">Loading...</p>}
      {!loading && pending.length === 0 && <div className="empty">Nothing is waiting. New submissions from organizations appear here.</div>}
      <div className="list">
        {pending.map(opp => (
          <div className="row" key={opp.id}>
            <div>
              <h3>{opp.title}</h3>
              <div className="meta">{opp.org_name} - {opp.type} - deadline {formatDate(opp.deadline)}</div>
              <p style={{marginTop: 6}}>{opp.description}</p>
            </div>
            <div className="side">
              <button className="btn sm" onClick={() => decide(opp, 'approved')}>Approve</button>
              <button className="btn sm ghost" onClick={() => decide(opp, 'rejected')}>Reject</button>
            </div>
          </div>
        ))}
      </div>

      <section>
        <h2>Publish an opportunity</h2>
        <form className="form wide" onSubmit={publish}>
          <label>Title<input name="title" required value={form.title} onChange={handleChange} /></label>
          <label>Organization<input name="org_name" required value={form.org_name} onChange={handleChange} /></label>
          <label>Type
            <select name="type" value={form.type} onChange={handleChange}>
              {['Internship', 'Hackathon', 'Workshop', 'Competition', 'Project', 'Scholarship'].map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Deadline<input name="deadline" type="date" required value={form.deadline} onChange={handleChange} /></label>
          <label>Required skills<input name="skills" value={form.skills} onChange={handleChange} placeholder="React, Git" /></label>
          <button className="btn">Publish</button>
        </form>
      </section>
    </>
  )
}
