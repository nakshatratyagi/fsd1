// Small helper functions used by many pages.

export const STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

// 2026-12-25 -> 25 Dec 2026
export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {day: '2-digit', month: 'short', year: 'numeric'})
}

// How many days until the deadline (negative = already passed)
export function daysLeft(deadline) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.ceil((new Date(deadline) - today) / 86400000)
}

// Returns [text to show, css class]
export function deadlineText(deadline) {
  const n = daysLeft(deadline)
  if (n < 0) return ['Closed', 'off']
  if (n === 0) return ['Deadline today', 'hot']
  if (n === 1) return ['Tomorrow', 'hot']
  return [n + ' days left', n <= 3 ? 'hot' : '']
}

// "React, Git" -> ["React", "Git"]
export function splitList(text) {
  return text.split(',').map(item => item.trim()).filter(item => item !== '')
}

export function levelFor(points) {
  if (points >= 250) return 'Leader'
  if (points >= 100) return 'Contributor'
  return 'Member'
}

export function competitionPhase(c) {
  if (daysLeft(c.ends_on) < 0) return 'Ended'
  if (daysLeft(c.starts_on) > 0) return 'Starts ' + formatDate(c.starts_on)
  return 'Live now'
}

// The skill-match score (rule based):
//   matched skills out of required skills -> up to 70 points
//   interest equals the opportunity's domain -> 20 points
//   GitHub link on the profile -> 10 points
export function matchScore(opp, profile) {
  if (!opp.skills || opp.skills.length === 0) return null
  const mySkills = (profile.skills || []).map(s => s.toLowerCase())
  const matched = []
  const missing = []
  for (const skill of opp.skills) {
    if (mySkills.includes(skill.toLowerCase())) matched.push(skill)
    else missing.push(skill)
  }
  let percent = (matched.length / opp.skills.length) * 70
  if ((profile.interests || []).includes(opp.domain)) percent = percent + 20
  if (profile.github) percent = percent + 10
  return {percent: Math.round(percent), matched, missing}
}
