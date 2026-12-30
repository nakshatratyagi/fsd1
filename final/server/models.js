// The 7 collections (like tables) stored in MongoDB.
import mongoose from 'mongoose'
const {Schema, model} = mongoose
const ObjectId = Schema.Types.ObjectId

// When we send a document to the browser: turn _id into id and hide private fields
const toJSON = {
  transform: (doc, ret) => {
    ret.id = String(ret._id)
    delete ret._id
    delete ret.__v
    delete ret.password_hash
    return ret
  }
}

export const User = model('User', new Schema({
  full_name: {type: String, default: ''},
  email: {type: String, required: true, unique: true, lowercase: true},
  password_hash: {type: String, required: true},
  role: {type: String, enum: ['student', 'organization', 'admin'], default: 'student'},
  branch: {type: String, default: ''},
  year: Number,
  skills: {type: [String], default: []},
  interests: {type: [String], default: []},
  github: String,
  active: {type: Boolean, default: true},
  created_at: {type: Date, default: Date.now}
}, {toJSON}))

export const Opportunity = model('Opportunity', new Schema({
  title: {type: String, required: true},
  org_name: {type: String, required: true},
  type: {type: String, required: true},
  domain: String, mode: String, location: String, pay: String, description: String, eligibility: String,
  skills: {type: [String], default: []},
  deadline: {type: Date, required: true},
  status: {type: String, enum: ['pending', 'approved', 'rejected', 'closed'], default: 'pending'},
  created_by: {type: ObjectId, ref: 'User'},
  created_at: {type: Date, default: Date.now}
}, {toJSON}))

// The status history lives inside each application (MongoDB lets us nest data)
const applicationSchema = new Schema({
  opportunity_id: {type: ObjectId, ref: 'Opportunity', required: true},
  student_id: {type: ObjectId, ref: 'User', required: true},
  status: {type: String, enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'], default: 'Applied'},
  history: [new Schema({status: String, changed_at: {type: Date, default: Date.now}}, {_id: false})],
  created_at: {type: Date, default: Date.now}
}, {toJSON})
applicationSchema.index({opportunity_id: 1, student_id: 1}, {unique: true})   // no duplicate applications
export const Application = model('Application', applicationSchema)

const bookmarkSchema = new Schema({student_id: {type: ObjectId, required: true}, opportunity_id: {type: ObjectId, required: true}}, {toJSON})
bookmarkSchema.index({student_id: 1, opportunity_id: 1}, {unique: true})
export const Bookmark = model('Bookmark', bookmarkSchema)

// The list of students who joined lives inside each competition
export const Competition = model('Competition', new Schema({
  title: {type: String, required: true},
  description: String,
  starts_on: Date,
  ends_on: Date,
  entries: [{type: ObjectId, ref: 'User'}]
}, {toJSON}))

// Every point a student earns is one row here. Totals and ranks are calculated from it.
export const PointEntry = model('PointEntry', new Schema({
  student_id: {type: ObjectId, ref: 'User', required: true},
  competition_id: {type: ObjectId, ref: 'Competition', default: null},
  points: {type: Number, required: true},
  reason: {type: String, required: true},
  created_at: {type: Date, default: Date.now}
}, {toJSON}))

export const AuditLog = model('AuditLog', new Schema({
  admin_id: {type: ObjectId, ref: 'User'},
  action: {type: String, required: true},
  detail: String,
  created_at: {type: Date, default: Date.now}
}, {toJSON}))
