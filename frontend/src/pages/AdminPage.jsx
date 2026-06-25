import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Users, Zap, CheckCircle, Clock, TrendingUp, ShieldCheck,
  AlertTriangle, Activity, Droplets, Ambulance, Building2,
  Wind, Eye, Check, X, Download, RefreshCw, Brain
} from 'lucide-react'
import { StatCard, Badge, Card, ProgressBar, Button } from '@/components/ui'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const SOS_WEEKLY = [
  { day: 'Mon', requests: 38, resolved: 36 },
  { day: 'Tue', requests: 47, resolved: 45 },
  { day: 'Wed', requests: 29, resolved: 29 },
  { day: 'Thu', requests: 56, resolved: 53 },
  { day: 'Fri', requests: 41, resolved: 39 },
  { day: 'Sat', requests: 50, resolved: 48 },
  { day: 'Sun', requests: 44, resolved: 44 },
]

const RESOURCE_DIST = [
  { name: 'Blood', value: 2847, color: '#ff2d55' },
  { name: 'Ambulance', value: 312, color: '#0a84ff' },
  { name: 'Hospital', value: 89, color: '#30d158' },
  { name: 'Oxygen', value: 47, color: '#00d4ff' },
  { name: 'Volunteer', value: 634, color: '#bf5af2' },
]

const HOURLY = Array.from({ length: 24 }, (_, h) => ({
  hour: `${h}:00`,
  sos: Math.floor(Math.random() * 12 + (h >= 8 && h <= 20 ? 8 : 1)),
}))

const PENDING_VERIFICATIONS = [
  { id: 1, name: 'Dr. Anita Rao', type: 'hospital_admin', entity: 'City Trauma Center', docs: 3, submitted: '2 hrs ago', status: 'pending' },
  { id: 2, name: 'MedGas Plus Ltd.', type: 'oxygen_supplier', entity: 'MedGas Plus', docs: 2, submitted: '4 hrs ago', status: 'pending' },
  { id: 3, name: 'Amar Singh', type: 'ambulance_driver', entity: 'MH-31-QP-9012', docs: 1, submitted: '6 hrs ago', status: 'pending' },
  { id: 4, name: 'RedCross Volunteer', type: 'volunteer', entity: 'Relief Corps', docs: 2, submitted: 'Yesterday', status: 'pending' },
]

const RECENT_SOS = [
  { id: '#SOS-0047', type: 'blood', user: 'Rahul Sharma', location: 'Dharampeth', time: '2 min ago', status: 'active', resource: 'Arjun Mehta (O+)' },
  { id: '#SOS-0046', type: 'ambulance', user: 'Sunita Deshpande', location: 'Sitabuldi', time: '18 min ago', status: 'resolved', resource: 'MH-31-AB-2201' },
  { id: '#SOS-0045', type: 'oxygen', user: 'Vikram Joshi', location: 'Sadar', time: '45 min ago', status: 'resolved', resource: 'MedGas Suppliers' },
  { id: '#SOS-0044', type: 'hospital', user: 'Meera Patel', location: 'Itwari', time: '1 hr ago', status: 'resolved', resource: 'AIIMS Trauma' },
]

const TYPE_COLORS = {
  blood: 'text-red-400', ambulance: 'text-blue-400',
  oxygen: 'text-cyan-400', hospital: 'text-green-400',
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card p-3 text-xs space-y-1 border border-white/10">
      <p className="text-gray-400 font-semibold">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: <b>{p.value}</b></p>
      ))}
    </div>
  )
}

export default function AdminPage() {
  const [verifications, setVerifications] = useState(PENDING_VERIFICATIONS)
  const [activeTab, setActiveTab] = useState('overview')

  const handleVerify = (id) => {
    setVerifications(prev => prev.filter(v => v.id !== id))
    toast.success('Resource verified successfully!')
  }

  const handleReject = (id) => {
    setVerifications(prev => prev.filter(v => v.id !== id))
    toast.error('Resource rejected.')
  }

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'verifications', label: `Verifications (${verifications.length})` },
    { id: 'sos', label: 'SOS Requests' },
    { id: 'ai', label: 'AI Insights' },
  ]

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <h1 className="text-2xl font-black text-white">Admin Dashboard</h1>
            <Badge status="active">System Healthy</Badge>
          </div>
          <p className="text-sm text-gray-500">Platform management and analytics</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost text-sm gap-2"><RefreshCw className="w-4 h-4" />Refresh</button>
          <button className="btn-cyan text-sm gap-2"><Download className="w-4 h-4" />Export Report</button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value="12,483" icon={Users} color="cyan" delta="234 this week" deltaType="up" />
        <StatCard label="Active SOS Today" value="47" icon={Zap} color="red" delta="8 vs yesterday" deltaType="up" />
        <StatCard label="Resolution Rate" value="96.2%" icon={CheckCircle} color="green" delta="2.1% this month" deltaType="up" />
        <StatCard label="Avg Response Time" value="4.8 min" icon={Clock} color="amber" delta="0.6 min faster" deltaType="up" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white/[0.03] border border-white/[0.07] rounded-xl w-fit">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
              activeTab === tab.id ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* SOS trend */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="section-header mb-0">Emergency Requests — Last 7 Days</p>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-400" />Requests</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-400" />Resolved</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={SOS_WEEKLY} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff2d55" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ff2d55" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="resGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#30d158" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#30d158" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="requests" name="Requests" stroke="#ff2d55" strokeWidth={2} fill="url(#reqGrad)" />
                  <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#30d158" strokeWidth={2} fill="url(#resGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Resource distribution */}
            <div className="glass-card p-5">
              <p className="section-header">Resource Distribution</p>
              <div className="flex items-center gap-6">
                <ResponsiveContainer width={140} height={140}>
                  <PieChart>
                    <Pie data={RESOURCE_DIST} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                      {RESOURCE_DIST.map((entry, i) => (
                        <Cell key={i} fill={entry.color} opacity={0.85} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-3">
                  {RESOURCE_DIST.map(({ name, value, color }) => (
                    <div key={name}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="flex items-center gap-1.5 text-gray-400">
                          <span className="w-2 h-2 rounded-full" style={{ background: color }} />{name}
                        </span>
                        <span className="font-bold" style={{ color }}>{value.toLocaleString()}</span>
                      </div>
                      <ProgressBar value={value} max={3000} color={name === 'Blood' ? 'red' : name === 'Hospital' ? 'green' : 'cyan'} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Hourly heatmap */}
          <div className="glass-card p-5">
            <p className="section-header">SOS Activity by Hour (Today)</p>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={HOURLY} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <XAxis dataKey="hour" tick={{ fill: '#444', fontSize: 9 }} axisLine={false} tickLine={false}
                  tickFormatter={v => v.split(':')[0] % 4 === 0 ? v : ''} />
                <YAxis tick={{ fill: '#444', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="sos" name="SOS" radius={[3, 3, 0, 0]}>
                  {HOURLY.map((entry, i) => (
                    <Cell key={i} fill={entry.sos > 10 ? '#ff2d55' : entry.sos > 5 ? '#ff9f0a' : '#0a84ff'} opacity={0.75} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent SOS */}
          <div className="glass-card p-5">
            <p className="section-header">Recent SOS Requests</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['Request ID', 'Type', 'User', 'Location', 'Resource Assigned', 'Time', 'Status'].map(h => (
                      <th key={h} className="text-left py-3 px-3 text-[11px] font-bold text-gray-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RECENT_SOS.map(row => (
                    <tr key={row.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-3 font-mono text-xs text-gray-500">{row.id}</td>
                      <td className="py-3 px-3"><span className={clsx('text-xs font-bold capitalize', TYPE_COLORS[row.type])}>{row.type}</span></td>
                      <td className="py-3 px-3 text-gray-300 text-xs font-medium">{row.user}</td>
                      <td className="py-3 px-3 text-gray-500 text-xs">{row.location}</td>
                      <td className="py-3 px-3 text-gray-400 text-xs">{row.resource}</td>
                      <td className="py-3 px-3 text-gray-600 text-xs">{row.time}</td>
                      <td className="py-3 px-3"><Badge status={row.status === 'active' ? 'critical' : 'resolved'}>{row.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VERIFICATIONS */}
      {activeTab === 'verifications' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{verifications.length} resource registrations awaiting admin review</p>
          {verifications.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3" />
              <p className="text-white font-bold">All caught up!</p>
              <p className="text-gray-500 text-sm mt-1">No pending verifications</p>
            </div>
          ) : (
            verifications.map((v, i) => (
              <motion.div key={v.id} className="glass-card p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-white">{v.name}</p>
                        <Badge status="pending">{v.type.replace('_', ' ')}</Badge>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{v.entity} · {v.docs} document{v.docs > 1 ? 's' : ''} submitted · {v.submitted}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="btn-ghost text-xs gap-1.5 px-3 py-2"><Eye className="w-3.5 h-3.5" />View Docs</button>
                    <button onClick={() => handleReject(v.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 transition-all">
                      <X className="w-3.5 h-3.5" />Reject
                    </button>
                    <button onClick={() => handleVerify(v.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-green-400 bg-green-500/10 border border-green-500/25 hover:bg-green-500/20 transition-all">
                      <Check className="w-3.5 h-3.5" />Verify
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* SOS tab */}
      {activeTab === 'sos' && (
        <div className="glass-card p-5">
          <p className="section-header">All SOS Requests</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['ID', 'Type', 'User', 'Location', 'Resource', 'Time', 'Status'].map(h => (
                    <th key={h} className="text-left py-3 px-3 text-[11px] font-bold text-gray-600 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...RECENT_SOS, ...RECENT_SOS.map(r => ({ ...r, id: r.id + 'x', status: 'resolved' }))].map(row => (
                  <tr key={row.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-3 font-mono text-xs text-gray-500">{row.id}</td>
                    <td className="py-3 px-3"><span className={clsx('text-xs font-bold capitalize', TYPE_COLORS[row.type])}>{row.type}</span></td>
                    <td className="py-3 px-3 text-gray-300 text-xs">{row.user}</td>
                    <td className="py-3 px-3 text-gray-500 text-xs">{row.location}</td>
                    <td className="py-3 px-3 text-gray-400 text-xs">{row.resource}</td>
                    <td className="py-3 px-3 text-gray-600 text-xs">{row.time}</td>
                    <td className="py-3 px-3"><Badge status={row.status === 'active' ? 'critical' : 'resolved'}>{row.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI Insights */}
      {activeTab === 'ai' && (
        <div className="space-y-6">
          <div className="glass-card p-5 border border-purple-500/20">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center">
                <Brain className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">AI/ML Prediction Engine</p>
                <p className="text-xs text-gray-500">Scikit-learn + XGBoost · Model accuracy: 94.7%</p>
              </div>
              <Badge status="active" className="ml-auto">Running</Badge>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { label: 'Peak hours today', value: '2PM – 5PM', color: 'text-amber-400', icon: Clock },
                { label: 'High demand area', value: 'Sitabuldi, Sadar', color: 'text-red-400', icon: Activity },
                { label: 'Blood type shortage', value: 'AB- (Critical)', color: 'text-red-400', icon: Droplets },
                { label: 'Predicted SOS (tomorrow)', value: '52 ± 4 requests', color: 'text-cyan-400', icon: TrendingUp },
                { label: 'Ambulance utilization', value: '78% avg today', color: 'text-blue-400', icon: Ambulance },
                { label: 'Model last trained', value: '6 hours ago', color: 'text-green-400', icon: Brain },
              ].map(({ label, value, color, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <Icon className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className={clsx('text-sm font-bold mt-0.5', color)}>{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card p-5">
            <p className="section-header">Demand Forecast — Next 24 Hours</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={HOURLY.map(h => ({ ...h, forecast: h.sos + Math.floor(Math.random() * 5 - 2) }))}>
                <defs>
                  <linearGradient id="foreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#bf5af2" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#bf5af2" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="hour" tick={{ fill: '#444', fontSize: 9 }} axisLine={false} tickLine={false}
                  tickFormatter={v => v.split(':')[0] % 6 === 0 ? v : ''} />
                <YAxis tick={{ fill: '#444', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="forecast" name="Predicted SOS" stroke="#bf5af2" strokeWidth={2} fill="url(#foreGrad)" strokeDasharray="4 2" />
                <Area type="monotone" dataKey="sos" name="Actual SOS" stroke="#00d4ff" strokeWidth={2} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
