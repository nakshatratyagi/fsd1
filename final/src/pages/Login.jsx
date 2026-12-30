// Sign in / create account page
import {useState} from 'react'
import {useAuth} from '../AuthContext'

export default function Login() {
  const {login, register, showMessage} = useAuth()
  const [mode, setMode] = useState('signin')   // 'signin' or 'signup'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()   // stop the page from reloading
    try {
      if (mode === 'signin') await login(email, password)
      else await register(fullName, email, password)
    } catch (error) {
      showMessage(error.message)
    }
  }

  return (
    <div className="wrap" style={{paddingTop: 48}}>
      <h1>CampusConnect</h1>
      <p className="meta" style={{margin: '8px 0 24px', fontSize: 16}}>
        Opportunities, skill matching and campus rankings for students.
      </p>
      <form className="form" onSubmit={handleSubmit}>
        {mode === 'signup' && (
          <label>Full name
            <input required value={fullName} onChange={e => setFullName(e.target.value)} />
          </label>
        )}
        <label>College email
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        <button className="btn">{mode === 'signin' ? 'Sign in' : 'Create account'}</button>
        <button type="button" className="link" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
          {mode === 'signin' ? 'New here? Create an account' : 'Already registered? Sign in'}
        </button>
      </form>
    </div>
  )
}
