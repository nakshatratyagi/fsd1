// Starts the server and connects to MongoDB.
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import adminRoutes from './routes/admin.js'
import studentRoutes from './routes/student.js'

const app = express()
app.use(cors({origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true}))
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ok: true}))
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api', studentRoutes)

// If any route crashes, send a clean error instead of a stack trace
app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({error: 'Something went wrong on the server.'})
})

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    const port = process.env.PORT || 4000
    app.listen(port, () => console.log('CampusConnect API running on port ' + port))
  })
  .catch(error => {
    console.error('Could not connect to MongoDB:', error.message)
    process.exit(1)
  })
