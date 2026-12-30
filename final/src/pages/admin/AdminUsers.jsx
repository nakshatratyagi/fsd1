// Admin tab 3: change a user's role, suspend or reactivate them.
import {useEffect, useState} from 'react'
import {api} from '../../api'
import {useAuth} from '../../AuthContext'

export default function AdminUsers() {
  const {profile, showMessage} = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  async function loadData() {
    try {
      setUsers(await api('/admin/users'))
    } catch (error) {
      showMessage(error.message)
    }
    setLoading(false)
  }
  useEffect(() => { loadData() }, [])

  async function changeRole(user, newRole) {
    try {
      await api('/admin/users/' + user.id, 'PATCH', {role: newRole})
      loadData()
    } catch (error) {
      showMessage(error.message)
    }
  }

  async function toggleActive(user) {
    try {
      await api('/admin/users/' + user.id, 'PATCH', {active: !user.active})
      loadData()
    } catch (error) {
      showMessage(error.message)
    }
  }

  if (loading) return <p className="empty">Loading...</p>

  return (
    <div className="tbl">
      <table>
        <thead><tr><th>Name</th><th>Branch</th><th>Role</th><th>Status</th></tr></thead>
        <tbody>
          {users.map(user => {
            const isMe = user.id === profile.id   // you cannot change your own account here
            return (
              <tr key={user.id}>
                <td>{user.full_name || 'Unnamed'}</td>
                <td>{user.branch}</td>
                <td>
                  <select value={user.role} disabled={isMe} onChange={e => changeRole(user, e.target.value)}>
                    <option>student</option><option>organization</option><option>admin</option>
                  </select>
                </td>
                <td>
                  <button className="btn sm ghost" disabled={isMe} onClick={() => toggleActive(user)}>
                    {user.active ? 'Suspend' : 'Reactivate'}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
