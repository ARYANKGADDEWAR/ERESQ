require('dotenv').config()
const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
const helmet = require('helmet')
const compression = require('compression')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')

const { initSocket } = require('./services/socket.service')
const logger = require('./utils/logger')
const errorHandler = require('./middleware/errorHandler')

// Route imports
const authRoutes = require('./routes/auth.routes')
const resourceRoutes = require('./routes/resource.routes')
const donorRoutes = require('./routes/donor.routes')
const ambulanceRoutes = require('./routes/ambulance.routes')
const hospitalRoutes = require('./routes/hospital.routes')
const oxygenRoutes = require('./routes/oxygen.routes')
const sosRoutes = require('./routes/sos.routes')
const notificationRoutes = require('./routes/notification.routes')
const adminRoutes = require('./routes/admin.routes')

const app = express()
const server = http.createServer(app)

// ─── Socket.io ────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})
initSocket(io)

// ─── Security Middleware ──────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}))

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}))

// ─── Rate Limiting ────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  message: { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many auth attempts. Try again in 15 minutes.' },
})

const sosLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many SOS requests. Slow down.' },
})

app.use(globalLimiter)

// ─── General Middleware ───────────────────────────────────
app.use(compression())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(morgan('combined', { stream: { write: msg => logger.http(msg.trim()) } }))

// Attach io to every request
app.use((req, _res, next) => { req.io = io; next() })

// ─── Health Check ─────────────────────────────────────────
app.get('/health', (_req, res) => res.json({
  status: 'ok',
  service: 'ERESQ API',
  version: '1.0.0',
  timestamp: new Date().toISOString(),
}))

// ─── API Routes ───────────────────────────────────────────
app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/resources', resourceRoutes)
app.use('/api/donors', donorRoutes)
app.use('/api/ambulances', ambulanceRoutes)
app.use('/api/hospitals', hospitalRoutes)
app.use('/api/oxygen', oxygenRoutes)
app.use('/api/sos', sosLimiter, sosRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/admin', adminRoutes)

// 404
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }))

// Global error handler
app.use(errorHandler)

// ─── Start Server ─────────────────────────────────────────
const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  logger.info(`🚑 ERESQ Server running on port ${PORT}`)
  logger.info(`📡 WebSocket ready`)
  logger.info(`🌍 Frontend: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully.')
  server.close(() => {
    logger.info('Server closed.')
    process.exit(0)
  })
})

module.exports = { app, server, io }
