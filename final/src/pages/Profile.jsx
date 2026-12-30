// Edit your own profile: name, branch, skills, interests, GitHub.
import {useState} from 'react'
import {api} from '../api'
import {useAuth} from '../AuthContext'
import {splitList} from '../helpers'

export default function Profile() {
  const {profile, reloadProfile, showMessage} = useAuth()

  // The form starts with the values already saved. Lists are shown as "a, b, c" text.
  const [form, setForm] = useState({
    full_name: profile.full_name,
    branch: profile.branch || '',
    year: profile.year || '',
    skills: profile.skills.join(', '),
    interests: profile.interests.join(', '),
    github: profile.github || ''
  })

  // One function updates whichever field was typed in (it uses the input's name)
  function handleChange(event) {
    setForm({...form, [event.target.name]: event.target.value})
  }

  async function save(event) {
    event.preventDefault()
    try {
      await api('/auth/me', 'PUT', {
        full_name: form.full_name,
        branch: form.branch,
        year: form.year === '' ? null : Number(form.year),
        skills: splitList(form.skills),
        interests: splitList(form.interests),
        github: form.github === '' ? null : form.github
      })
      showMessage('Profile saved.')
      reloadProfile()
    } catch (error) {
      showMessage(error.message)
    }
  }

  return (
    <>
      <h1 style={{fontSize: 32, marginBottom: 18}}>Profile</h1>
      <form className="form" onSubmit={save}>
        <label>Full name
          <input name="full_name" value={form.full_name} onChange={handleChange} required />
        </label>
        <label>Branch
          <input name="branch" value={form.branch} onChange={handleChange} placeholder="CSE-DS" />
        </label>
        <label>Year
          <input name="year" type="number" min="1" max="4" value={form.year} onChange={handleChange} />
        </label>
        <label>Skills, separated by commas
          <input name="skills" value={form.skills} onChange={handleChange} placeholder="JavaScript, React, Python" />
        </label>
        <label>Interests, separated by commas (for example Web Development, Data Science)
          <input name="interests" value={form.interests} onChange={handleChange} />
        </label>
        <label>GitHub profile link
          <input name="github" value={form.github} onChange={handleChange} />
        </label>
        <button className="btn">Save profile</button>
      </form>
    </>
  )
}
