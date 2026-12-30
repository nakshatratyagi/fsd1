// Admin-only routes. requireRole('admin') blocks everyone else.
import {Router} from 'express'
import {User, Opportunity, Application, Competition, PointEntry, AuditLog} from '../models.js'
import {requireLogin, requireRole} from '../middleware.js'
import {addPoints} from './student.js'

const router = Router()
router.use(requireLogin, requireRole('admin'))

async function log(admin, action, detail) {
  await AuditLog.create({admin_id: admin._id, action, detail})
}

router.get('/stats', async (req, res) => {
  res.json({
    users: await User.find({}, 'role active'),
    opportunities: await Opportunity.find({}, 'status'),
    applications: await Application.find({}, 'status'),
    log: await AuditLog.find().sort({created_at: -1}).limit(8)
  })
})

// ---- opportunities ----
router.get('/pending', async (req, res) => res.json(await Opportunity.find({status: 'pending'}).sort({created_at: 1})))

router.post('/opportunities', async (req, res) => {
  const opp = await Opportunity.create({...req.body, status: 'approved', created_by: req.user._id})
  await log(req.user, 'Added opportunity', opp.title)
  res.json(opp)
})

router.patch('/opportunities/:id', async (req, res) => {
  const opp = await Opportunity.findByIdAndUpdate(req.params.id, {status: req.body.status}, {new: true})
  if (!opp) return res.status(404).json({error: 'Opportunity not found.'})
  await log(req.user, req.body.status + ' opportunity', opp.title)
  res.json(opp)
})

// ---- users ----
router.get('/users', async (req, res) => res.json(await User.find().sort({created_at: 1})))

router.patch('/users/:id', async (req, res) => {
  if (req.params.id === String(req.user._id)) return res.status(400).json({error: 'You cannot change your own account.'})
  const user = await User.findById(req.params.id)
  if (!user) return res.status(404).json({error: 'User not found.'})
  if (req.body.role) {
    user.role = req.body.role
    await log(req.user, 'Changed role to ' + req.body.role, user.full_name)
  }
  if (req.body.active !== undefined) {
    user.active = req.body.active
    await log(req.user, req.body.active ? 'Reactivated user' : 'Suspended user', user.full_name)
  }
  await user.save()
  res.json(user)
})

// ---- applications: change a status (history and points are handled here) ----
router.get('/applications', async (req, res) => {
  const apps = await Application.find().populate('opportunity_id', 'title').populate('student_id', 'full_name').sort({created_at: -1})
  res.json(apps.map(a => ({
    id: String(a._id), status: a.status, created_at: a.created_at,
    student: a.student_id ? a.student_id.full_name : 'Unknown', opportunity: a.opportunity_id ? a.opportunity_id.title : 'Deleted'
  })))
})

router.patch('/applications/:id', async (req, res) => {
  const app = await Application.findById(req.params.id)
  if (!app) return res.status(404).json({error: 'Application not found.'})
  const newStatus = req.body.status
  if (newStatus === app.status) return res.json({ok: true})
  app.status = newStatus
  app.history.push({status: newStatus})                     // keep the history
  await app.save()
  if (newStatus === 'Shortlisted') await addPoints(app.student_id, 20, 'Shortlisted for an opportunity')
  if (newStatus === 'Selected') await addPoints(app.student_id, 50, 'Selected for an opportunity')
  await log(req.user, 'Set status to ' + newStatus, String(app._id))
  res.json({ok: true})
})

// ---- competitions and points ----
router.post('/competitions', async (req, res) => {
  const comp = await Competition.create(req.body)
  await log(req.user, 'Created competition', comp.title)
  res.json(comp)
})

router.post('/points', async (req, res) => {
  const {competition_id, student_id, points, reason} = req.body
  await addPoints(student_id, Number(points), reason, competition_id)
  await log(req.user, 'Awarded ' + points + ' points', reason)
  res.json({ok: true})
})

export default router
