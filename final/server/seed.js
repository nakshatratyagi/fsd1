// Adds sample opportunities and competitions (only if the database is empty). Run: npm run seed
import 'dotenv/config'
import mongoose from 'mongoose'
import {Opportunity, Competition} from './models.js'

const inDays = n => new Date(Date.now() + n * 86400000)
await mongoose.connect(process.env.MONGODB_URI)

if (await Opportunity.countDocuments() === 0) {
  const base = {status: 'approved'}
  await Opportunity.insertMany([
    {...base, title: 'Frontend Developer Intern', org_name: 'Northwind Labs', type: 'Internship', domain: 'Web Development', mode: 'Hybrid', location: 'Noida', pay: 'Rs 15,000 / month', description: 'Build interface components for a logistics dashboard.', eligibility: 'CSE or IT, semester 3 to 6', skills: ['JavaScript', 'React', 'Git', 'CSS'], deadline: inDays(5)},
    {...base, title: 'Data Analyst Internship', org_name: 'Quantia Analytics', type: 'Internship', domain: 'Data Science', mode: 'Remote', location: 'Anywhere in India', pay: 'Rs 12,000 / month', description: 'Clean survey data and present weekly findings.', eligibility: 'CSE-DS, semester 4 and above', skills: ['Python', 'SQL', 'Excel', 'Statistics'], deadline: inDays(12)},
    {...base, title: 'Campus Hackathon 2026', org_name: 'ABES Innovation Cell', type: 'Hackathon', domain: 'Web Development', mode: 'On-site', location: 'ABES Engineering College', pay: 'Prizes up to Rs 50,000', description: 'A 24-hour build event in teams of up to four.', eligibility: 'All branches', skills: ['JavaScript', 'Git', 'Problem Solving'], deadline: inDays(3)},
    {...base, title: 'React Workshop', org_name: 'GDSC ABES', type: 'Workshop', domain: 'Web Development', mode: 'On-site', location: 'ABES Engineering College', pay: 'Free', description: 'Hands-on weekend session on components, state and routing.', eligibility: 'All branches, semester 2 and above', skills: ['JavaScript', 'HTML', 'CSS'], deadline: inDays(9)},
    {...base, title: 'Merit Scholarship in Technology', org_name: 'TechBridge Foundation', type: 'Scholarship', domain: 'General', mode: 'Remote', location: 'Online', pay: 'Rs 40,000 one-time', description: 'Awarded on academic record and a short statement.', eligibility: 'CGPA 8.0 or above', skills: [], deadline: inDays(26)},
    {title: 'UI Design Internship', org_name: 'Studio Meridian', type: 'Internship', domain: 'Design', mode: 'Remote', location: 'Anywhere in India', pay: 'Rs 10,000 / month', description: 'Support the design team with wireframes.', eligibility: 'Any branch, semester 3 and above', skills: ['Figma', 'CSS', 'HTML'], deadline: inDays(18), status: 'pending'}
  ])
  console.log('Added sample opportunities')
}
if (await Competition.countDocuments() === 0) {
  await Competition.insertMany([
    {title: 'Inter-Branch Coding Contest', description: 'Three timed rounds. Points are awarded by placing.', starts_on: inDays(-2), ends_on: inDays(10)},
    {title: 'Campus Hackathon 2026', description: 'Team build event. Points go to each member of the winning teams.', starts_on: inDays(3), ends_on: inDays(4)}
  ])
  console.log('Added sample competitions')
}
await mongoose.disconnect()
