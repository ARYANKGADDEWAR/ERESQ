const jwt = require('jsonwebtoken')
const logger = require('../utils/logger')

let onlineUsers = new Map() // userId -> { socketId, role, lat, lng }
let io

function initSocket(socketIO) {
  io = socketIO

  // Auth middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Authentication required'))
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      socket.user = decoded
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    const userId = socket.user?.id
    logger.info(`Socket connected: ${socket.id} (user: ${userId})`)

    // ── User goes online ─────────────────────────────────
    socket.on('user:online', ({ role } = {}) => {
      onlineUsers.set(userId, { socketId: socket.id, role: role || socket.user?.role, lat: null, lng: null })
      broadcastOnlineCount()
      socket.emit('user:online:ack', { userId, connected: true })
    })

    // ── Location update ──────────────────────────────────
    socket.on('location:update', ({ lat, lng }) => {
      if (!lat || !lng) return
      const userData = onlineUsers.get(userId) || {}
      onlineUsers.set(userId, { ...userData, lat, lng, updatedAt: Date.now() })

      // Broadcast to role-specific rooms (e.g. admin dashboard, nearby users)
      socket.to('admin:room').emit('location:user', { userId, lat, lng, role: userData.role })
    })

    // ── SOS broadcast ────────────────────────────────────
    socket.on('sos:create', (data) => {
      const alert = {
        id: data.id || `sos_${Date.now()}`,
        userId,
        type: data.type,
        lat: data.lat,
        lng: data.lng,
        description: data.description,
        timestamp: new Date().toISOString(),
      }

      // Broadcast to all admins
      io.to('admin:room').emit('sos:new', alert)

      // Broadcast to all ambulance drivers
      io.to('ambulance:room').emit('sos:new', alert)

      // Broadcast to all volunteers if type matches
      if (['blood', 'general'].includes(data.type)) {
        io.to('volunteer:room').emit('sos:new', alert)
      }

      logger.info(`SOS broadcast: type=${data.type} from user=${userId}`)
    })

    // ── SOS resolved ─────────────────────────────────────
    socket.on('sos:resolve', ({ id }) => {
      io.emit('sos:resolved', { id })
    })

    // ── Room management ──────────────────────────────────
    socket.on('room:join', (room) => {
      socket.join(room)
      logger.info(`Socket ${socket.id} joined room: ${room}`)
    })

    socket.on('room:leave', (room) => {
      socket.leave(room)
    })

    // ── Ambulance request accepted ────────────────────────
    socket.on('ambulance:accepted', ({ requestUserId, ambulanceData }) => {
      const targetSocket = [...onlineUsers.entries()]
        .find(([uid]) => uid === requestUserId)?.[1]?.socketId
      if (targetSocket) {
        io.to(targetSocket).emit('ambulance:coming', {
          ...ambulanceData,
          message: 'An ambulance has been dispatched to your location',
        })
      }
    })

    // ── Notification push ────────────────────────────────
    socket.on('notify:user', ({ targetUserId, notification }) => {
      const targetSocket = onlineUsers.get(targetUserId)?.socketId
      if (targetSocket) {
        io.to(targetSocket).emit('notification:new', notification)
      }
    })

    // ── Disconnect ───────────────────────────────────────
    socket.on('disconnect', () => {
      onlineUsers.delete(userId)
      broadcastOnlineCount()
      logger.info(`Socket disconnected: ${socket.id}`)
    })
  })
}

function broadcastOnlineCount() {
  io?.emit('stats:online', onlineUsers.size)
}

// Emit to a specific user by userId
function emitToUser(userId, event, data) {
  const socketId = onlineUsers.get(userId)?.socketId
  if (socketId) io?.to(socketId).emit(event, data)
}

// Broadcast to a room
function emitToRoom(room, event, data) {
  io?.to(room).emit(event, data)
}

// Broadcast globally
function emitGlobal(event, data) {
  io?.emit(event, data)
}

function getOnlineCount() {
  return onlineUsers.size
}

function getOnlineUsers() {
  return [...onlineUsers.entries()].map(([id, data]) => ({ id, ...data }))
}

module.exports = { initSocket, emitToUser, emitToRoom, emitGlobal, getOnlineCount, getOnlineUsers }
