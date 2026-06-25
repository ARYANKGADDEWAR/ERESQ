import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const { token, user } = useAuth()
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const [onlineCount, setOnlineCount] = useState(0)
  const [liveAlerts, setLiveAlerts] = useState([])

  useEffect(() => {
    if (!token) return

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
      auth: { token },
      transports: ['websocket'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    })

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('user:online', { userId: user?.id, role: user?.role })
    })

    socket.on('disconnect', () => setConnected(false))

    socket.on('stats:online', (count) => setOnlineCount(count))

    socket.on('sos:new', (alert) => {
      setLiveAlerts(prev => [alert, ...prev].slice(0, 20))
    })

    socket.on('sos:resolved', ({ id }) => {
      setLiveAlerts(prev => prev.filter(a => a.id !== id))
    })

    socketRef.current = socket

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [token, user])

  const emitLocation = (lat, lng) => {
    socketRef.current?.emit('location:update', { lat, lng, userId: user?.id, role: user?.role })
  }

  const emitSOS = (sosData) => {
    socketRef.current?.emit('sos:create', sosData)
  }

  const joinRoom = (room) => socketRef.current?.emit('room:join', room)
  const leaveRoom = (room) => socketRef.current?.emit('room:leave', room)

  const subscribe = (event, handler) => {
    socketRef.current?.on(event, handler)
    return () => socketRef.current?.off(event, handler)
  }

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected, onlineCount, liveAlerts, emitLocation, emitSOS, joinRoom, leaveRoom, subscribe }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => {
  const ctx = useContext(SocketContext)
  if (!ctx) throw new Error('useSocket must be used inside SocketProvider')
  return ctx
}
