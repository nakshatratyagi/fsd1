// Security checks that run before a route. This replaces the database security rules we had before.
import jwt from 'jsonwebtoken'
import {User} from './models.js'

// Make a login token (valid for 7 days)
export function makeToken(user) {
  return jwt.sign({id: String(user._id)}, process.env.JWT_SECRET, {expiresIn: '7d'})
}

// Check 1: is the person logged in?
export async function requireLogin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({error: 'Please sign in.'})
  try {
    const data = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(data.id)
    if (!user) return res.status(401).json({error: 'Please sign in again.'})
    if (!user.active) return res.status(403).json({error: 'This account is suspended. Contact the administrator.'})
    req.user = user
    next()
  } catch (error) {
    res.status(401).json({error: 'Session expired. Please sign in again.'})
  }
}

// Check 2: does the person have the right role?
export function requireRole(...roles) {
  return (req, res, next) => {
    if (roles.includes(req.user.role)) next()
    else res.status(403).json({error: 'You do not have permission to do this.'})
  }
}
