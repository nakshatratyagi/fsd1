// Admin tab 4: create competitions and award points to students.
import {useEffect, useState} from 'react'
import {api} from '../../api'
import {useAuth} from '../../AuthContext'

export default function AdminCompetitions() {
  const {showMessage} = useAuth()
  const [competitions, setCompetitions] = useState([])
  const [students, setStudents] = useState([])
  const [newComp, setNewComp] = useState({title: '', description: '', starts_on: '', ends_on: ''})
  const [award, setAward] = useState({competition_id: '', student_id: '', points: '', reason: ''})

  async function loadData() {
    try {
      const overview = await api('/competitions/overview')
      const users = await api('/admin/users')
      setCompetitions(overview.competitions)
      setStudents(users.filter(u => u.role === 'student'))
    } catch (error) {
      showMessage(error.message)
    }
  }
  useEffect(() => { loadData() }, [])

  function changeNewComp(event) {
    setNewComp({...newComp, [event.target.name]: event.target.value})
  }
  function changeAward(event) {
    setAward({...award, [event.target.name]: event.target.value})
  }

  async function createCompetition(event) {
    event.preventDefault()
    try {
      await api('/admin/competitions', 'POST', newComp)
      showMessage('Competition created.')
      setNewComp({title: '', description: '', starts_on: '', ends_on: ''})
      loadData()
    } catch (error) {
      showMessage(error.message)
    }
  }

  async function awardPoints(event) {
    event.preventDefault()
    try {
      await api('/admin/points', 'POST', {...award, points: Number(award.points)})
      showMessage('Points awarded.')
      setAward({...award, points: '', reason: ''})
    } catch (error) {
      showMessage(error.message)
    }
  }

  return (
    <>
      <h2>Create a competition</h2>
      <form className="form wide" onSubmit={createCompetition}>
        <label>Title<input name="title" required value={newComp.title} onChange={changeNewComp} /></label>
        <label>Description<input name="description" value={newComp.description} onChange={changeNewComp} /></label>
        <label>Starts<input name="starts_on" type="date" required value={newComp.starts_on} onChange={changeNewComp} /></label>
        <label>Ends<input name="ends_on" type="date" required value={newComp.ends_on} onChange={changeNewComp} /></label>
        <button className="btn">Create</button>
      </form>

      <section>
        <h2>Award points</h2>
        <form className="form wide" onSubmit={awardPoints}>
          <label>Competition
            <select name="competition_id" required value={award.competition_id} onChange={changeAward}>
              <option value="">Choose</option>
              {competitions.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
          <label>Student
            <select name="student_id" required value={award.student_id} onChange={changeAward}>
              <option value="">Choose</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.full_name || s.email}</option>)}
            </select>
          </label>
          <label>Points<input name="points" type="number" min="1" required value={award.points} onChange={changeAward} /></label>
          <label>Reason<input name="reason" required value={award.reason} onChange={changeAward} placeholder="First place, coding contest" /></label>
          <button className="btn">Award</button>
        </form>
      </section>
    </>
  )
}
