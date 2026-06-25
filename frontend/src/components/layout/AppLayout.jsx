import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { useSocket } from '@/context/SocketContext'
import {
  Home, Map, LayoutDashboard, Droplets, Ambulance, Building2,
  Wind, ShieldCheck, History, User, Bell, LogOut, ChevronLeft,
  ChevronRight, Zap, Settings, Menu, X, Activity, HeartHandshake
} from 'lucide-react'
import { Badge } from '@/components/ui'
import { clsx } from 'clsx'
import NotificationPanel from '@/components/dashboard/NotificationPanel'
import SOSButton from '@/components/dashboard/SOSButton'

const NAV_ITEMS = [
  { to: '/', icon: Home, label: 'Home', exact: true },
  { to: '/map', icon: Map, label: 'Live Map' },
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/donors', icon: Droplets, label: 'Blood Donors', color: 'text-red-400' },
  { to: '/ambulances', icon: Ambulance, label: 'Ambulances', color: 'text-blue-400' },
  { to: '/hospitals', icon: Building2, label: 'Hospitals', color: 'text-green-400' },
  { to: '/oxygen', icon: Wind, label: 'Oxygen', color: 'text-cyan-400' },
  { to: '/volunteers', icon: HeartHandshake, label: 'Volunteers', color: 'text-purple-400' },
]

const BOTTOM_NAV = [
  { to: '/admin', icon: ShieldCheck, label: 'Admin', roles: ['admin'] },
  { to: '/history', icon: History, label: 'History' },
  { to: '/profile', icon: User, label: 'Profile' },
]

function SidebarLink({ to, icon: Icon, label, expanded, color, exact }) {
  return (
    <NavLink
      to={to}
      end={exact}
      className={({ isActive }) => clsx(
        'group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative',
        expanded ? 'mx-2' : 'mx-1 justify-center',
        isActive
          ? 'bg-white/10 text-white border border-white/12'
          : 'text-gray-500 hover:text-gray-200 hover:bg-white/[0.05]'
      )}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-red-400"
              layoutId="nav-indicator"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <Icon className={clsx('w-4.5 h-4.5 flex-shrink-0', isActive ? (color || 'text-white') : color || '')} style={{ width: 18, height: 18 }} />
          <AnimatePresence>
            {expanded && (
              <motion.span
                className="text-sm font-medium whitespace-nowrap overflow-hidden"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </>
      )}
    </NavLink>
  )
}

export default function AppLayout({ children }) {
  const [expanded, setExpanded] = useState(true)
  const [notifOpen, setNotifOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const { connected, onlineCount, liveAlerts } = useSocket()
  const location = useLocation()

  // Close mobile nav on route change
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const unreadCount = liveAlerts.length

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">

      {/* ── Desktop Sidebar ──────────────────────────────── */}
      <motion.aside
        className="hidden lg:flex flex-col h-full border-r border-white/[0.06] bg-bg-secondary flex-shrink-0 relative z-30"
        animate={{ width: expanded ? 220 : 64 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Logo */}
        <div className={clsx('flex items-center gap-3 px-4 py-5 border-b border-white/[0.06]', !expanded && 'justify-center px-0')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center flex-shrink-0 shadow-red">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <AnimatePresence>
            {expanded && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <p className="text-sm font-black tracking-tight text-white">ERESQ</p>
                <p className="text-[10px] text-gray-500 leading-none mt-0.5">Emergency Platform</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Connection status */}
        <div className={clsx('flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.04]', !expanded && 'justify-center px-0')}>
          <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', connected ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.8)]' : 'bg-red-400')} />
          <AnimatePresence>
            {expanded && (
              <motion.p className="text-[11px] text-gray-500 whitespace-nowrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {connected ? `Live · ${onlineCount} online` : 'Reconnecting…'}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto scrollable">
          {NAV_ITEMS.map(item => (
            <SidebarLink key={item.to} {...item} expanded={expanded} />
          ))}
          <div className="mx-3 my-3 border-t border-white/[0.06]" />
          {BOTTOM_NAV.filter(n => !n.roles || n.roles.includes(user?.role)).map(item => (
            <SidebarLink key={item.to} {...item} expanded={expanded} />
          ))}
        </nav>

        {/* SOS quick button */}
        <div className={clsx('p-2 border-t border-white/[0.06]', !expanded && 'flex justify-center')}>
          <NavLink to="/sos" className={clsx(
            'flex items-center gap-2.5 rounded-xl font-bold text-white transition-all duration-200 animate-glow-red',
            'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600',
            expanded ? 'px-4 py-3 w-full' : 'w-10 h-10 justify-center'
          )}>
            <Zap className="w-4 h-4 flex-shrink-0" />
            <AnimatePresence>
              {expanded && (
                <motion.span className="text-sm tracking-wider whitespace-nowrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  SOS EMERGENCY
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        </div>

        {/* User section */}
        <div className={clsx('p-3 border-t border-white/[0.06]', !expanded && 'flex justify-center')}>
          {expanded ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-white">{user?.name?.[0] || 'U'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-200 truncate">{user?.name || 'Guest'}</p>
                <p className="text-[10px] text-gray-500 capitalize">{user?.role || 'user'}</p>
              </div>
              <button onClick={logout} className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-red-400 transition-colors">
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button onClick={logout} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-red-400 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Toggle collapse */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="absolute -right-3 top-16 w-6 h-6 rounded-full bg-bg-elevated border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-white/20 transition-all z-10"
        >
          {expanded ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>
      </motion.aside>

      {/* ── Mobile nav overlay ───────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.div
              className="absolute left-0 top-0 bottom-0 w-64 bg-bg-secondary border-r border-white/[0.06] flex flex-col"
              initial={{ x: -264 }} animate={{ x: 0 }} exit={{ x: -264 }}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            >
              <div className="flex items-center justify-between px-4 py-5 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-white">ERESQ</p>
                    <p className="text-[10px] text-gray-500">Emergency Platform</p>
                  </div>
                </div>
                <button onClick={() => setMobileOpen(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-400">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 py-3 overflow-y-auto space-y-0.5">
                {[...NAV_ITEMS, ...BOTTOM_NAV.filter(n => !n.roles || n.roles.includes(user?.role))].map(item => (
                  <SidebarLink key={item.to} {...item} expanded={true} />
                ))}
              </nav>
              <div className="p-3 border-t border-white/[0.06]">
                <NavLink to="/sos" className="flex items-center gap-2.5 px-4 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-red-600 to-red-700 w-full">
                  <Zap className="w-4 h-4" /><span className="text-sm">SOS EMERGENCY</span>
                </NavLink>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main area ────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 flex-shrink-0 border-b border-white/[0.06] flex items-center px-4 lg:px-6 gap-4 bg-bg-secondary/60 backdrop-blur-md z-20">
          <button className="lg:hidden w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-gray-400" onClick={() => setMobileOpen(true)}>
            <Menu className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 mr-auto">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-gray-500 font-medium">Real-Time Emergency Platform</span>
            <span className="hidden sm:flex items-center gap-1.5 ml-3 text-[10px] text-green-400 font-semibold">
              <span className="live-dot" />LIVE
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setNotifOpen(true)}
              className="relative w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/[0.07] flex items-center justify-center text-gray-400 hover:text-white transition-all"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="notif-dot" />}
            </button>
            <NavLink to="/settings" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/[0.07] flex items-center justify-center text-gray-400 hover:text-white transition-all">
              <Settings className="w-4 h-4" />
            </NavLink>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/[0.07]">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
                <span className="text-[10px] font-bold text-white">{user?.name?.[0] || '?'}</span>
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-semibold text-gray-200 leading-none">{user?.name || 'Guest'}</p>
                <p className="text-[10px] text-gray-500 capitalize mt-0.5">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto scrollable">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Notification panel */}
      <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  )
}
