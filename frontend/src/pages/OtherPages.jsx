import { useState } from 'react'
import { motion } from 'framer-motion'
import { Wind, Plus, Star, Clock, MapPin, Phone, Truck, Edit, Save, LogOut, Bell, Shield, User, HeartHandshake } from 'lucide-react'
import { StatCard, Badge, Toggle, Modal, Button, ProgressBar } from '@/components/ui'
import { OxygenCard } from '@/components/dashboard/ResourceCards'
import { useAuth } from '@/context/AuthContext'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

/* ────────────────────────────────────────────────────────── */
/* OXYGEN PAGE                                               */
/* ────────────────────────────────────────────────────────── */
const DEMO_SUPPLIERS = [
  { id: 1, business_name: 'MedGas Suppliers', stock: 12, price_per_unit: 800, delivery_available: true, distance_km: 1.8, available: true, rating: 4.8, phone: '+91 9876000001' },
  { id: 2, business_name: 'OxyFast Services', stock: 4, price_per_unit: 750, delivery_available: true, distance_km: 2.4, available: true, rating: 4.5, phone: '+91 9876000002' },
  { id: 3, business_name: 'AirCare Medical', stock: 28, price_per_unit: 850, delivery_available: false, distance_km: 3.7, available: true, rating: 4.9, phone: '+91 9876000003' },
  { id: 4, business_name: 'BreathEasy Co.', stock: 1, price_per_unit: 900, delivery_available: true, distance_km: 4.2, available: true, rating: 4.1, phone: '+91 9876000004' },
  { id: 5, business_name: 'PureAir Solutions', stock: 0, price_per_unit: 780, delivery_available: false, distance_km: 5.0, available: false, rating: 4.3, phone: '+91 9876000005' },
]

export function OxygenPage() {
  const [showRegister, setShowRegister] = useState(false)
  const [deliveryOnly, setDeliveryOnly] = useState(false)
  const [availOnly, setAvailOnly] = useState(false)
  const [form, setForm] = useState({ business_name: '', stock: '', price_per_unit: '', delivery_available: true })
  const [submitting, setSubmitting] = useState(false)

  const filtered = DEMO_SUPPLIERS.filter(s => {
    if (deliveryOnly && !s.delivery_available) return false
    if (availOnly && s.stock === 0) return false
    return true
  })

  const handleRegister = async (e) => {
    e.preventDefault(); setSubmitting(true)
    await new Promise(r => setTimeout(r, 1200)); setSubmitting(false); setShowRegister(false)
    toast.success('Registered as oxygen supplier! Pending admin verification.')
  }

  return (
    <div className="p-6 space-y-6 max-w-screen-xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1"><Wind className="w-5 h-5 text-cyan-400" /><h1 className="text-2xl font-black text-white">Oxygen Cylinders</h1></div>
          <p className="text-sm text-gray-500">Real-time stock from verified oxygen suppliers near you</p>
        </div>
        <button onClick={() => setShowRegister(true)} className="btn-cyan gap-2"><Plus className="w-4 h-4" />Register Supplier</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Stock" value="1,204" icon={Wind} color="cyan" />
        <StatCard label="Active Suppliers" value="47" icon={Plus} color="green" />
        <StatCard label="Requests Today" value="89" icon={Clock} color="amber" />
        <StatCard label="Low Stock Alerts" value="3" icon={Bell} color="red" sublabel="Below 2 units" />
      </div>

      <div className="glass-card p-4 flex items-center gap-4 flex-wrap">
        <Toggle checked={deliveryOnly} onChange={setDeliveryOnly} label="Delivery available only" />
        <Toggle checked={availOnly} onChange={setAvailOnly} label="In-stock only" />
        <span className="text-xs text-gray-500 ml-auto">{filtered.length} suppliers</span>
      </div>

      <div className="glass-card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06]">
              {['Supplier', 'Stock', 'Price/Cylinder', 'Delivery', 'Distance', 'Rating', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left py-3 px-4 text-[11px] font-bold text-gray-600 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => (
              <motion.tr key={s.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors"
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <td className="py-3 px-4"><p className="text-sm font-semibold text-white">{s.business_name}</p></td>
                <td className="py-3 px-4">
                  <span className={clsx('text-sm font-black', s.stock > 10 ? 'text-green-400' : s.stock > 3 ? 'text-amber-400' : 'text-red-400')}>{s.stock} units</span>
                </td>
                <td className="py-3 px-4 text-gray-300 font-medium">₹{s.price_per_unit}</td>
                <td className="py-3 px-4">
                  {s.delivery_available ? <span className="flex items-center gap-1 text-xs text-green-400 font-semibold"><Truck className="w-3 h-3" />Yes</span>
                    : <span className="text-xs text-gray-600">Pickup only</span>}
                </td>
                <td className="py-3 px-4 text-gray-400 text-xs">{s.distance_km} km</td>
                <td className="py-3 px-4">
                  <span className="flex items-center gap-1 text-xs text-amber-400 font-semibold"><Star className="w-3 h-3" />{s.rating}</span>
                </td>
                <td className="py-3 px-4"><Badge status={s.stock > 0 ? 'available' : 'offline'}>{s.stock > 0 ? 'In Stock' : 'Out'}</Badge></td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button onClick={() => window.location.href = `tel:${s.phone}`} className="w-7 h-7 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 hover:bg-green-500/20 transition-all"><Phone className="w-3 h-3" /></button>
                    <button className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 hover:bg-cyan-500/20 transition-all"><MapPin className="w-3 h-3" /></button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={showRegister} onClose={() => setShowRegister(false)} title="Register as O₂ Supplier" size="sm">
        <form onSubmit={handleRegister} className="space-y-4">
          <div><label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Business Name</label>
            <input value={form.business_name} onChange={e => setForm({ ...form, business_name: e.target.value })} required placeholder="MedGas Pvt. Ltd." className="input-field" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Current Stock</label>
              <input type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required placeholder="10" className="input-field" /></div>
            <div><label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Price / Cylinder (₹)</label>
              <input type="number" min="0" value={form.price_per_unit} onChange={e => setForm({ ...form, price_per_unit: e.target.value })} required placeholder="800" className="input-field" /></div>
          </div>
          <Toggle checked={form.delivery_available} onChange={v => setForm({ ...form, delivery_available: v })} label="Delivery available" description="Can deliver to patient location" />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowRegister(false)} className="btn-ghost flex-1">Cancel</button>
            <Button type="submit" variant="cyan" loading={submitting} className="flex-1">Register</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

/* ────────────────────────────────────────────────────────── */
/* HISTORY PAGE                                              */
/* ────────────────────────────────────────────────────────── */
const HISTORY_DATA = [
  { id: '#SOS-2024-0047', type: 'blood', date: 'Today, 2:34 PM', resource: 'Arjun Mehta (O+)', eta: '8 min', status: 'resolved', rating: 5 },
  { id: '#SOS-2024-0046', type: 'ambulance', date: 'Yesterday, 6:12 PM', resource: 'MH-31-AB-2201', eta: '6 min', status: 'resolved', rating: 5 },
  { id: '#SOS-2024-0044', type: 'oxygen', date: 'Dec 19, 11:20 AM', resource: 'MedGas Suppliers', eta: '12 min', status: 'resolved', rating: 4 },
  { id: '#SOS-2024-0040', type: 'hospital', date: 'Dec 15, 3:45 PM', resource: 'City General Hospital', eta: '4 min', status: 'resolved', rating: 5 },
  { id: '#SOS-2024-0038', type: 'blood', date: 'Dec 12, 9:30 AM', resource: 'Priya Sharma (O+)', eta: '—', status: 'cancelled', rating: null },
  { id: '#SOS-2024-0033', type: 'ambulance', date: 'Dec 8, 2:15 PM', resource: 'MH-31-XY-4502', eta: '11 min', status: 'resolved', rating: 4 },
]

const TYPE_EMOJI = { blood: '🩸', ambulance: '🚑', oxygen: '🫁', hospital: '🏥', fire: '🔥', police: '👮' }
const TYPE_COLOR = { blood: 'text-red-400', ambulance: 'text-blue-400', oxygen: 'text-cyan-400', hospital: 'text-green-400' }

export function HistoryPage() {
  return (
    <div className="p-6 space-y-6 max-w-screen-xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-white mb-1">Emergency History</h1>
          <p className="text-sm text-gray-500">Your past emergency requests and resolutions</p>
        </div>
        <button className="btn-ghost gap-2 text-sm"><Save className="w-4 h-4" />Export CSV</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Requests" value={HISTORY_DATA.length} icon={Clock} color="cyan" />
        <StatCard label="Resolved" value={HISTORY_DATA.filter(h => h.status === 'resolved').length} icon={Shield} color="green" />
        <StatCard label="Avg Rating Given" value="4.8★" icon={Star} color="amber" />
        <StatCard label="Avg Response Time" value="7.4 min" icon={Clock} color="blue" />
      </div>

      <div className="glass-card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06]">
              {['Request ID', 'Type', 'Date & Time', 'Resource Used', 'ETA', 'Status', 'Rating'].map(h => (
                <th key={h} className="text-left py-3 px-4 text-[11px] font-bold text-gray-600 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HISTORY_DATA.map((row, i) => (
              <motion.tr key={row.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors"
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <td className="py-3 px-4 font-mono text-xs text-gray-500">{row.id}</td>
                <td className="py-3 px-4">
                  <span className={clsx('flex items-center gap-1.5 text-xs font-bold capitalize', TYPE_COLOR[row.type])}>
                    {TYPE_EMOJI[row.type]} {row.type}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-400 text-xs">{row.date}</td>
                <td className="py-3 px-4 text-gray-300 text-xs font-medium">{row.resource}</td>
                <td className="py-3 px-4 text-xs"><span className="text-cyan-400 font-semibold">{row.eta}</span></td>
                <td className="py-3 px-4"><Badge status={row.status === 'resolved' ? 'resolved' : 'offline'}>{row.status}</Badge></td>
                <td className="py-3 px-4 text-amber-400 text-sm">
                  {row.rating ? '★'.repeat(row.rating) + '☆'.repeat(5 - row.rating) : <span className="text-gray-600 text-xs">—</span>}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ────────────────────────────────────────────────────────── */
/* PROFILE PAGE                                              */
/* ────────────────────────────────────────────────────────── */
export function ProfilePage() {
  const { user, logout, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: user?.name || 'Rahul Sharma', phone: user?.phone || '+91 9876543210', address: 'Dharampeth, Nagpur, Maharashtra', blood_group: user?.blood_group || 'O+' })
  const [saving, setSaving] = useState(false)
  const [notifSMS, setNotifSMS] = useState(true)
  const [notifWhatsApp, setNotifWhatsApp] = useState(true)
  const [notifPush, setNotifPush] = useState(false)

  const handleSave = async () => {
    setSaving(true); await new Promise(r => setTimeout(r, 900)); setSaving(false); setEditing(false)
    toast.success('Profile updated!')
  }

  const CONTACTS = [
    { name: 'Meera Sharma', relation: 'Mother', phone: '+91 9123456789', color: 'from-purple-500 to-blue-600' },
    { name: 'Vikram Sharma', relation: 'Father', phone: '+91 9234567890', color: 'from-green-500 to-teal-600' },
  ]

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      {/* Profile header */}
      <motion.div className="glass-card p-6 flex items-center gap-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-2xl font-black text-white flex-shrink-0">
          {form.name[0]}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-black text-white">{form.name}</h1>
            <Badge status="available">{user?.role?.replace('_', ' ') || 'User'}</Badge>
          </div>
          <p className="text-sm text-gray-500 mt-1">{user?.email || 'rahul@example.com'}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-gray-600">Member since Dec 2024</span>
            <span className="text-xs text-red-400 font-semibold">Blood: {form.blood_group}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {editing
            ? <Button onClick={handleSave} variant="primary" size="sm" loading={saving}><Save className="w-3.5 h-3.5" />Save</Button>
            : <button onClick={() => setEditing(true)} className="btn-ghost text-sm gap-2"><Edit className="w-4 h-4" />Edit</button>}
          <button onClick={logout} className="btn-ghost text-sm gap-2 text-red-400 hover:text-red-300"><LogOut className="w-4 h-4" />Logout</button>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Personal Info */}
        <motion.div className="glass-card p-5 space-y-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <p className="section-header">Personal Information</p>
          {[
            { label: 'Full Name', key: 'name', placeholder: 'Your full name' },
            { label: 'Phone Number', key: 'phone', placeholder: '+91 9876543210' },
            { label: 'Address', key: 'address', placeholder: 'City, State' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">{f.label}</label>
              {editing
                ? <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className="input-field" placeholder={f.placeholder} />
                : <p className="text-sm text-gray-300 font-medium py-2.5 px-3 bg-white/[0.02] border border-white/[0.06] rounded-xl">{form[f.key]}</p>}
            </div>
          ))}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Blood Group</label>
            {editing
              ? <select value={form.blood_group} onChange={e => setForm({ ...form, blood_group: e.target.value })} className="input-field">
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => <option key={bg}>{bg}</option>)}
              </select>
              : <p className="text-sm font-bold text-red-400 py-2.5 px-3 bg-red-500/10 border border-red-500/20 rounded-xl">{form.blood_group}</p>}
          </div>
        </motion.div>

        <div className="space-y-5">
          {/* Emergency contacts */}
          <motion.div className="glass-card p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="flex items-center justify-between mb-4">
              <p className="section-header mb-0">Emergency Contacts</p>
              <button className="btn-ghost text-xs gap-1.5 py-1.5 px-2.5"><Plus className="w-3 h-3" />Add</button>
            </div>
            <div className="space-y-3">
              {CONTACTS.map(c => (
                <div key={c.name} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <div className={clsx('w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center text-sm font-bold text-white flex-shrink-0', c.color)}>{c.name[0]}</div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-200">{c.name}</p>
                    <p className="text-xs text-gray-500">{c.relation} · {c.phone}</p>
                  </div>
                  <button className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-600 hover:text-gray-300 transition-colors"><Edit className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Notification preferences */}
          <motion.div className="glass-card p-5 space-y-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <p className="section-header">Notifications</p>
            <Toggle checked={notifSMS} onChange={setNotifSMS} label="SOS Alerts via SMS" description="Receive emergency alerts on your phone" />
            <Toggle checked={notifWhatsApp} onChange={setNotifWhatsApp} label="WhatsApp Updates" description="Get status updates via WhatsApp" />
            <Toggle checked={notifPush} onChange={setNotifPush} label="Push Notifications" description="Browser/app push notifications" />
          </motion.div>
        </div>
      </div>
    </div>
  )
}

/* ────────────────────────────────────────────────────────── */
/* VOLUNTEERS PAGE                                           */
/* ────────────────────────────────────────────────────────── */
const VOLUNTEERS = [
  { id: 1, name: 'Rohit Kamath', skills: ['First Aid', 'Blood Collection'], distance_km: 0.9, available: true, requests_completed: 23 },
  { id: 2, name: 'Anjali Deshmukh', skills: ['CPR', 'Trauma Support'], distance_km: 1.4, available: true, requests_completed: 15 },
  { id: 3, name: 'Sandeep Wagh', skills: ['Driver', 'Medical Escort'], distance_km: 2.1, available: false, requests_completed: 8 },
  { id: 4, name: 'Ritu Shukla', skills: ['Nurse', 'First Aid'], distance_km: 3.2, available: true, requests_completed: 41 },
]

export function VolunteersPage() {
  return (
    <div className="p-6 space-y-6 max-w-screen-xl">
      <div>
        <div className="flex items-center gap-2 mb-1"><HeartHandshake className="w-5 h-5 text-purple-400" /><h1 className="text-2xl font-black text-white">Volunteers</h1></div>
        <p className="text-sm text-gray-500">Community emergency helpers near you</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Volunteers" value="634" icon={HeartHandshake} color="purple" />
        <StatCard label="Available Now" value="412" icon={Shield} color="green" />
        <StatCard label="Missions Completed" value="8,341" icon={Shield} color="cyan" />
        <StatCard label="Avg Response" value="4.2 min" icon={Clock} color="amber" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        {VOLUNTEERS.map((v, i) => (
          <motion.div key={v.id} className="glass-card p-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-xl flex-shrink-0">🤝</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-bold text-white">{v.name}</p>
                  <Badge status={v.available ? 'available' : 'busy'}>{v.available ? 'Available' : 'Busy'}</Badge>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-gray-500">{v.distance_km} km</span>
                  <span className="text-xs text-gray-600">·</span>
                  <span className="text-xs text-purple-400 font-semibold">{v.requests_completed} missions</span>
                </div>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {v.skills.map(s => <span key={s} className="px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10px] text-purple-400">{s}</span>)}
                </div>
              </div>
              <button className="w-8 h-8 rounded-xl bg-green-500/15 border border-green-500/25 flex items-center justify-center text-green-400 hover:bg-green-500/25 transition-all flex-shrink-0">
                <Phone className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
