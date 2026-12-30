// Everything a logged-in user can do: browse, save, apply, rankings, competitions.
import {Router} from 'express'
import {User, Opportunity, Application, Bookmark, Competition, PointEntry} from '../models.js'
import {requireLogin, requireRole} from '../middleware.js'

const router = Router()
router.use(requireLogin)   // every route in this file needs a login

export async function addPoints(student_id, points, reason, competition_id = null) {
  await PointEntry.create({student_id, points, reason, competition_id})
}

router.get('/opportunities', async (req, res) => {
  res.json(await Opportunity.find({status: 'approved'}))
})

router.get('/opportunities/:id', async (req, res) => {
  const opp = await Opportunity.findById(req.params.id)
  if (!opp || (opp.status !== 'approved' && req.user.role !== 'admin')) return res.status(404).json({error: 'Opportunity not found.'})
  res.json(opp)
})

// ---- saved opportunities ----
router.get('/bookmarks', async (req, res) => {
  const list = await Bookmark.find({student_id: req.user._id})
  res.json(list.map(b => String(b.opportunity_id)))
})
router.post('/bookmarks/:id', async (req, res) => {
  const filter = {student_id: req.user._id, opportunity_id: req.params.id}
  const existing = await Bookmark.findOne(filter)
  if (existing) await existing.deleteOne()
  else await Bookmark.create(filter)
  res.json({ok: true})
})

// ---- applications ----
router.post('/applications', requireRole('student'), async (req, res) => {
  const opp = await Opportunity.findById(req.body.opportunity_id)
  if (!opp || opp.status !== 'approved') return res.status(400).json({error: 'This opportunity is not open.'})
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (opp.deadline < today) return res.status(400).json({error: 'The deadline has passed.'})
  try {
    await Application.create({
      opportunity_id: opp._id, student_id: req.user._id,
      history: [{status: 'Applied'}]
    })
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({error: 'You have already applied.'})   // unique index
    throw error
  }
  await addPoints(req.user._id, 5, 'Applied to an opportunity')
  res.json({ok: true})
})

// Shape one application the way the screens expect it
export function shapeApplication(app) {
  return {
    id: String(app._id),
    opportunity_id: String(app.opportunity_id._id || app.opportunity_id),
    student_id: String(app.student_id._id || app.student_id),
    status: app.status,
    created_at: app.created_at,
    opportunities: app.opportunity_id.title ? {title: app.opportunity_id.title, org_name: app.opportunity_id.org_name, deadline: app.opportunity_id.deadline} : null,
    application_history: app.history.map(h => ({status: h.status, changed_at: h.changed_at}))
  }
}
router.get('/applications/mine', async (req, res) => {
  const apps = await Application.find({student_id: req.user._id}).populate('opportunity_id').sort({created_at: -1})
  res.json(apps.map(shapeApplication))
})

// ---- ranking ----
// Rule: students with equal points share a rank (same as SQL rank()).
export async function getLeaderboard() {
  const students = await User.find({role: 'student', active: true})
  const totals = await PointEntry.aggregate([{$group: {_id: '$student_id', points: {$sum: '$points'}}}])
  const pointsOf = {}
  totals.forEach(t => { pointsOf[String(t._id)] = t.points })

  const rows = students.map(s => ({
    student_id: String(s._id), full_name: s.full_name, branch: s.branch, year: s.year,
    points: pointsOf[String(s._id)] || 0
  }))
  rows.sort((a, b) => b.points - a.points)

  rows.forEach((row, i) => {
    const before = rows[i - 1]
    row.campus_rank = before && before.points === row.points ? before.campus_rank : i + 1
  })
  const perBranch = {}
  rows.forEach(row => {
    const list = perBranch[row.branch] || (perBranch[row.branch] = [])
    const before = list[list.length - 1]
    row.branch_rank = before && before.points === row.points ? before.branch_rank : list.length + 1
    list.push(row)
  })
  return rows
}
router.get('/leaderboard', async (req, res) => res.json(await getLeaderboard()))

// ---- competitions ----
async function getStandings() {
  const totals = await PointEntry.aggregate([
    {$match: {competition_id: {$ne: null}}},
    {$group: {_id: {c: '$competition_id', s: '$student_id'}, points: {$sum: '$points'}}}
  ])
  const users = await User.find({_id: {$in: totals.map(t => t._id.s)}})
  const nameOf = {}
  users.forEach(u => { nameOf[String(u._id)] = u.full_name })
  const rows = totals.map(t => ({
    competition_id: String(t._id.c), student_id: String(t._id.s), full_name: nameOf[String(t._id.s)] || 'Student', points: t.points
  }))
  rows.sort((a, b) => b.points - a.points)
  const placeCount = {}
  rows.forEach(row => {
    placeCount[row.competition_id] = (placeCount[row.competition_id] || 0) + 1
    row.place = placeCount[row.competition_id]
  })
  return rows
}

router.get('/competitions/overview', async (req, res) => {
  const comps = await Competition.find().sort({starts_on: 1})
  const myPoints = await PointEntry.find({student_id: req.user._id}).sort({created_at: -1}).limit(8)
  res.json({
    competitions: comps.map(c => ({id: String(c._id), title: c.title, description: c.description, starts_on: c.starts_on, ends_on: c.ends_on})),
    joinedIds: comps.filter(c => c.entries.some(e => String(e) === String(req.user._id))).map(c => String(c._id)),
    standings: await getStandings(),
    ledger: myPoints,
    leaderboard: await getLeaderboard()
  })
})

router.post('/competitions/:id/join', requireRole('student'), async (req, res) => {
  const comp = await Competition.findById(req.params.id)
  if (!comp) return res.status(404).json({error: 'Competition not found.'})
  if (!comp.entries.some(e => String(e) === String(req.user._id))) {
    comp.entries.push(req.user._id)
    await comp.save()
  }
  res.json({ok: true})
})

export default router
