// Admin area. Only admins can see it. It has four tabs, each in its own file.
import {useState} from 'react'
import {Navigate} from 'react-router-dom'
import {useAuth} from '../AuthContext'
import AdminOverview from './admin/AdminOverview'
import AdminApprovals from './admin/AdminApprovals'
import AdminApplications from './admin/AdminApplications'
import AdminUsers from './admin/AdminUsers'
import AdminCompetitions from './admin/AdminCompetitions'

export default function Admin() {
  const {profile} = useAuth()
  const [tab, setTab] = useState('Overview')

  if (profile.role !== 'admin') return <Navigate to="/" />

  return (
    <>
      <h1 style={{fontSize: 32, marginBottom: 18}}>Admin</h1>
      <div className="tabs">
        {['Overview', 'Approvals', 'Applications', 'Users', 'Competitions'].map(name => (
          <button key={name} className={tab === name ? 'on' : ''} onClick={() => setTab(name)}>{name}</button>
        ))}
      </div>
      {tab === 'Overview' && <AdminOverview />}
      {tab === 'Approvals' && <AdminApprovals />}
      {tab === 'Applications' && <AdminApplications />}
      {tab === 'Users' && <AdminUsers />}
      {tab === 'Competitions' && <AdminCompetitions />}
    </>
  )
}
