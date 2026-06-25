import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Droplets, Ambulance, Building2, Wind, Zap, Bell, CheckCheck } from 'lucide-react'
import { notificationAPI } from '@/services/api'
import { formatDistanceToNow } from 'date-fns'
import { clsx } from 'clsx'

const ICON_MAP = {
  blood: { icon: Droplets, color: 'text-red-400', bg: 'bg-red-500/15' },
  ambulance: { icon: Ambulance, color: 'text-blue-400', bg: 'bg-blue-500/15' },
  hospital: { icon: Building2, color: 'text-green-400', bg: 'bg-green-500/15' },
  oxygen: { icon: Wind, color: 'text-cyan-400', bg: 'bg-cyan-500/15' },
  sos: { icon: Zap, color: 'text-red-400', bg: 'bg-red-500/15 animate-pulse' },
  default: { icon: Bell, color: 'text-gray-400', bg: 'bg-white/10' },
}

export default function NotificationPanel({ open, onClose }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)

  // Mock notifications for demo
  const DEMO = [
    { id: 1, type: 'sos', title: 'SOS Alert Nearby', message: 'Emergency request for O+ blood in Dharampeth, 1.2 km away.', created_at: new Date(Date.now() - 2 * 60000).toISOString(), read: false },
    { id: 2, type: 'ambulance', title: 'Ambulance Assigned', message: 'MH-31-AB-2201 is en route. ETA: 6 minutes.', created_at: new Date(Date.now() - 15 * 60000).toISOString(), read: false },
    { id: 3, type: 'blood', title: 'Donor Available', message: 'Arjun Mehta (O+) accepted your blood request.', created_at: new Date(Date.now() - 45 * 60000).toISOString(), read: true },
    { id: 4, type: 'hospital', title: 'Bed Available', message: 'City General Hospital ICU has 2 beds available.', created_at: new Date(Date.now() - 2 * 3600000).toISOString(), read: true },
    { id: 5, type: 'oxygen', title: 'Stock Low Alert', message: 'BreathEasy Co. oxygen stock is critically low (1 unit).', created_at: new Date(Date.now() - 4 * 3600000).toISOString(), read: true },
  ]

  useEffect(() => {
    if (open) setNotifications(DEMO)
  }, [open])

  const markRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const unread = notifications.filter(n => !n.read).length

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed top-0 right-0 bottom-0 w-full max-w-sm z-[101] flex flex-col"
            style={{ background: 'rgba(14,16,24,0.98)', borderLeft: '1px solid rgba(255,255,255,0.07)' }}
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/[0.07]">
              <div>
                <h2 className="text-base font-bold text-white">Notifications</h2>
                {unread > 0 && <p className="text-xs text-gray-500 mt-0.5">{unread} unread</p>}
              </div>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <button onClick={markAllRead} className="btn-ghost text-xs gap-1.5 px-3 py-1.5">
                    <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
                <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto scrollable divide-y divide-white/[0.04]">
              {notifications.map(n => {
                const meta = ICON_MAP[n.type] || ICON_MAP.default
                const Icon = meta.icon
                return (
                  <motion.button
                    key={n.id}
                    className={clsx('w-full text-left p-4 hover:bg-white/[0.03] transition-colors flex gap-3', !n.read && 'bg-white/[0.02]')}
                    onClick={() => markRead(n.id)}
                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  >
                    <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', meta.bg)}>
                      <Icon className={clsx('w-4 h-4', meta.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={clsx('text-sm font-semibold', n.read ? 'text-gray-300' : 'text-white')}>{n.title}</p>
                        {!n.read && <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0 mt-1" />}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                      <p className="text-[10px] text-gray-600 mt-1.5">
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
