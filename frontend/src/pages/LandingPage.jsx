import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Zap, Map, Droplets, Ambulance, Building2, Wind,
  ShieldCheck, Flame, HeartHandshake, ArrowRight,
  Activity, Globe, Clock, CheckCircle, ChevronRight
} from 'lucide-react'

const LIVE_STATS = [
  { label: 'Active Donors', value: '2,847', color: 'text-red-400', icon: Droplets },
  { label: 'Ambulances Online', value: '312', color: 'text-blue-400', icon: Ambulance },
  { label: 'Hospitals Connected', value: '89', color: 'text-green-400', icon: Building2 },
  { label: 'SOS Resolved Today', value: '1,204', color: 'text-cyan-400', icon: CheckCircle },
]

const FEATURES = [
  {
    icon: Droplets, color: 'from-red-600 to-red-500', border: 'border-red-500/20', glow: 'shadow-[0_0_30px_rgba(255,45,85,0.15)]',
    title: 'Blood Donor Matching', desc: 'AI-powered real-time blood group matching. Find compatible donors within seconds, ranked by distance and availability.'
  },
  {
    icon: Ambulance, color: 'from-blue-600 to-blue-500', border: 'border-blue-500/20', glow: 'shadow-[0_0_30px_rgba(10,132,255,0.15)]',
    title: 'Live Ambulance Tracking', desc: 'GPS-tracked ambulances with live ETA calculation and route optimization via Socket.io real-time streams.'
  },
  {
    icon: Building2, color: 'from-green-600 to-green-500', border: 'border-green-500/20', glow: 'shadow-[0_0_30px_rgba(48,209,88,0.15)]',
    title: 'Hospital Availability', desc: 'Live ICU bed counts, oxygen status, blood bank availability and emergency service status updated every 30 seconds.'
  },
  {
    icon: Wind, color: 'from-cyan-600 to-cyan-500', border: 'border-cyan-500/20', glow: 'shadow-[0_0_30px_rgba(0,212,255,0.15)]',
    title: 'Oxygen Cylinder Stock', desc: 'Real-time inventory from verified suppliers with price comparison, delivery options and instant booking.'
  },
  {
    icon: Activity, color: 'from-purple-600 to-purple-500', border: 'border-purple-500/20', glow: 'shadow-[0_0_30px_rgba(191,90,242,0.15)]',
    title: 'AI-Powered Ranking', desc: 'ML model (Scikit-learn + XGBoost) ranks resources by distance, response time, ratings and emergency type for optimal matches.'
  },
  {
    icon: Zap, color: 'from-amber-600 to-amber-500', border: 'border-amber-500/20', glow: 'shadow-[0_0_30px_rgba(255,159,10,0.15)]',
    title: 'One-Tap SOS Alert', desc: 'Single tap broadcasts your live GPS to nearest ambulances, blood donors, family contacts and volunteers simultaneously.'
  },
]

const EMERGENCY_TYPES = [
  { icon: Droplets, label: 'Blood', color: '#ff2d55' },
  { icon: Ambulance, label: 'Ambulance', color: '#0a84ff' },
  { icon: Building2, label: 'Hospital', color: '#30d158' },
  { icon: Wind, label: 'Oxygen', color: '#00d4ff' },
  { icon: ShieldCheck, label: 'Police', color: '#bf5af2' },
  { icon: Flame, label: 'Fire', color: '#ff9f0a' },
  { icon: HeartHandshake, label: 'Volunteer', color: '#64d2ff' },
]

function AnimatedCounter({ target, duration = 2000 }) {
  const [current, setCurrent] = useState(0)
  const num = parseInt(target.replace(/[^0-9]/g, ''))
  const suffix = target.replace(/[0-9]/g, '').trim()

  useEffect(() => {
    let start = 0
    const step = num / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= num) { setCurrent(num); clearInterval(timer) }
      else setCurrent(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [num, duration])

  return <>{current.toLocaleString()}{suffix}</>
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-primary hex-bg overflow-hidden">
      {/* Radial glows */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-500/8 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500/6 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">

        {/* ── Header ───────────────────────────────────────── */}
        <motion.nav
          className="flex items-center justify-between mb-20"
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-red">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-base font-black tracking-tight text-white">ERESQ</p>
              <p className="text-[10px] text-gray-500 leading-none">Emergency Resource Locator</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/map" className="btn-ghost text-sm">Live Map</Link>
            <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </motion.nav>

        {/* ── Hero ─────────────────────────────────────────── */}
        <div className="text-center mb-20">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/25 bg-red-500/8 mb-8"
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
          >
            <span className="live-dot" />
            <span className="text-xs font-semibold text-red-300 tracking-wide">LIVE EMERGENCY PLATFORM</span>
          </motion.div>

          <motion.h1
            className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-[1.05]"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          >
            <span className="text-gradient-white">Find Emergency</span>
            <br />
            <span className="text-gradient-red">Help in Seconds</span>
          </motion.h1>

          <motion.p
            className="text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          >
            Real-time platform connecting you to blood donors, ambulances, hospitals, oxygen, police and fire stations. One tap. Live location. Instant help.
          </motion.p>

          <motion.div
            className="flex items-center justify-center gap-4 flex-wrap mb-12"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          >
            <Link to="/sos" className="btn-primary text-base px-8 py-4 rounded-2xl animate-glow-red">
              <Zap className="w-5 h-5" /> Trigger SOS
            </Link>
            <Link to="/map" className="btn-cyan text-base px-8 py-4 rounded-2xl">
              <Map className="w-5 h-5" /> View Live Map
            </Link>
            <Link to="/register" className="btn-ghost text-base px-8 py-4 rounded-2xl">
              Create Account <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          {/* Emergency type chips */}
          <motion.div
            className="flex items-center justify-center gap-3 flex-wrap"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
          >
            {EMERGENCY_TYPES.map(({ icon: Icon, label, color }) => (
              <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.07] hover:border-white/[0.12] transition-all cursor-pointer">
                <Icon className="w-3.5 h-3.5" style={{ color }} />
                <span className="text-xs font-medium text-gray-400">{label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── Live Stats ───────────────────────────────────── */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        >
          {LIVE_STATS.map(({ label, value, color, icon: Icon }) => (
            <div key={label} className="glass-card p-5 text-center group hover:border-white/12 transition-all">
              <Icon className={`w-5 h-5 mx-auto mb-3 ${color}`} />
              <p className={`text-3xl font-black tracking-tight mb-1 ${color}`}>
                <AnimatedCounter target={value} />
              </p>
              <p className="text-xs text-gray-500 font-medium">{label}</p>
            </div>
          ))}
        </motion.div>

        {/* ── Features ─────────────────────────────────────── */}
        <div className="mb-20">
          <div className="text-center mb-10">
            <p className="text-xs font-bold text-gray-500 tracking-widest uppercase mb-3">Platform Capabilities</p>
            <h2 className="text-3xl font-black text-gradient-white">Everything You Need in a Crisis</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, color, border, glow, title, desc }, i) => (
              <motion.div
                key={title}
                className={`glass-card p-6 border ${border} ${glow} hover:scale-[1.01] transition-transform cursor-default`}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Tech Stack ───────────────────────────────────── */}
        <motion.div
          className="glass-card p-8 mb-20 border border-cyan-500/15"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        >
          <div className="text-center mb-8">
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Production Stack</p>
            <h2 className="text-2xl font-black text-white">Built for the Real World</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Frontend', items: ['React 18 + Vite', 'Tailwind CSS', 'Framer Motion', 'Leaflet.js'] },
              { label: 'Backend', items: ['Node.js + Express', 'Socket.io RT', 'JWT Auth', 'REST APIs'] },
              { label: 'Database', items: ['PostgreSQL', 'Supabase', 'Prisma ORM', 'Redis Cache'] },
              { label: 'AI / Infra', items: ['Python + Scikit-learn', 'XGBoost Demand AI', 'Twilio SOS SMS', 'Vercel + Railway'] },
            ].map(({ label, items }) => (
              <div key={label}>
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-3">{label}</p>
                <ul className="space-y-2">
                  {items.map(item => (
                    <li key={item} className="flex items-center gap-2 text-sm text-gray-400">
                      <ChevronRight className="w-3 h-3 text-gray-600 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── CTA ──────────────────────────────────────────── */}
        <motion.div
          className="text-center pb-16"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
        >
          <div className="glass-card p-10 border border-red-500/15 bg-gradient-to-br from-red-500/5 to-transparent">
            <h2 className="text-3xl font-black text-gradient-red mb-3">Ready to Save Lives?</h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">Register as a blood donor, volunteer, hospital admin or ambulance driver and be part of the emergency network.</p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link to="/register" className="btn-primary text-base px-8 py-3.5 rounded-xl">
                Join the Network <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-ghost text-base px-8 py-3.5 rounded-xl">
                Sign In
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
