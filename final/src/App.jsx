// The main file: decides what to show (login page or the app) and sets up the page routes.
import {HashRouter, Routes, Route, NavLink, Link, Navigate} from 'react-router-dom'
import {isConfigured} from './api'
import {AuthProvider, useAuth} from './AuthContext'
import Login from './pages/Login'
import Opportunities from './pages/Opportunities'
import OpportunityDetail from './pages/OpportunityDetail'
import Dashboard from './pages/Dashboard'
import MyApplications from './pages/MyApplications'
import Competitions from './pages/Competitions'
import Profile from './pages/Profile'
import Admin from './pages/Admin'

// The top bar plus the page that matches the address
function Layout() {
  const {profile, logout} = useAuth()
  return (
    <>
      <header>
        <div className="wrap bar">
          <Link className="logo" to="/">CampusConnect</Link>
          <nav>
            <NavLink end to="/">Opportunities</NavLink>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/applications">My applications</NavLink>
            <NavLink to="/competitions">Competitions</NavLink>
            <NavLink to="/profile">Profile</NavLink>
            {profile.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <span className="who">{profile.full_name || 'Student'} ({profile.role})</span>
          <button className="link" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main>
        <div className="wrap">
          <Routes>
            <Route path="/" element={<Opportunities />} />
            <Route path="/opp/:id" element={<OpportunityDetail />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/applications" element={<MyApplications />} />
            <Route path="/competitions" element={<Competitions />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </main>
      <footer><div className="wrap">CampusConnect - ABES Engineering College FSD mini project</div></footer>
    </>
  )
}

// Not logged in -> login page. Logged in -> the app.
function AppContent() {
  const {profile, loading} = useAuth()
  if (loading) return <p className="empty">Loading...</p>
  if (!profile) return <Login />
  return <Layout />
}

export default function App() {
  if (!isConfigured) {
    return (
      <div className="wrap" style={{paddingTop: 48}}>
        <h2>Database not connected</h2>
        <p className="meta">Copy .env.example to .env, set VITE_API_URL to your server address, then restart.</p>
      </div>
    )
  }
  return (
    <AuthProvider>
      <HashRouter>
        <AppContent />
      </HashRouter>
    </AuthProvider>
  )
}
