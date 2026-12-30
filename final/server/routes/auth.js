// Sign up, sign in, and your own profile.
import {Router} from 'express'
import bcrypt from 'bcryptjs'
import {User} from '../models.js'
import {makeToken, requireLogin} from '../middleware.js'

const router = Router()
const isAdminEmail = email => email.toLowerCase() === (process.env.ADMIN_EMAIL || '').toLowerCase()

router.post('/register', async (req, res) => {
  const {full_name, email, password} = req.body
  if (!email || !password || password.length < 6) {
    return res.status(400).json({error: 'Email and a password of at least 6 characters are required.'})
  }
  if (await User.findOne({email: email.toLowerCase()})) {
    return res.status(400).json({error: 'This email is already registered. Please sign in.'})
  }
  const password_hash = await bcrypt.hash(password, 10)   // never store the real password
  const role = isAdminEmail(email) ? 'admin' : 'student'  // everyone else is always a student
  const user = await User.create({full_name, email, password_hash, role})
  res.json({token: makeToken(user), user})
})

router.post('/login', async (req, res) => {
  const {email, password} = req.body
  const user = await User.findOne({email: (email || '').toLowerCase()})
  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    return res.status(400).json({error: 'Wrong email or password.'})
  }
  if (!user.active) return res.status(403).json({error: 'This account is suspended. Contact the administrator.'})
  if (isAdminEmail(user.email) && user.role !== 'admin') {
    user.role = 'admin'
    await user.save()
  }
  res.json({token: makeToken(user), user})
})

router.get('/me', requireLogin, (req, res) => res.json(req.user))

// Only these fields can be changed by the user. "role" is not here, so nobody can make themselves admin.
router.put('/me', requireLogin, async (req, res) => {
  const allowed = ['full_name', 'branch', 'year', 'skills', 'interests', 'github']
  for (const field of allowed) {
    if (req.body[field] !== undefined) req.user[field] = req.body[field]
  }
  await req.user.save()
  res.json(req.user)
})

export default router
