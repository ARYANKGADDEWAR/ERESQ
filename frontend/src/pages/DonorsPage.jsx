import { useState } from 'react'
import { motion } from 'framer-motion'
import { Droplets, Search, Filter, Plus, Phone, Send, CheckCircle, X } from 'lucide-react'
import { StatCard, Badge, Toggle, Modal, Button } from '@/components/ui'
import { BloodDonorCard } from '@/components/dashboard/ResourceCards'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const BLOOD_GROUPS = ['All', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
const RADII = ['2 km', '5 km', '10 km', '25 km', '50 km']

const DEMO_DONORS = [
  { id: 1, name: 'Arjun Mehta', blood_group: 'O+', age: 28, distance_km: 1.2, available: true, donation_count: 5, phone: '+91 9876543210', last_donated_at: '2024-09-15' },
  { id: 2, name: 'Priya Sharma', blood_group: 'O+', age: 24, distance_km: 2.1, available: true, donation_count: 2, phone: '+91 9234567890', last_donated_at: '2024-07-20' },
  { id: 3, name: 'Rohan Gupta', blood_group: 'A+', age: 32, distance_km: 2.9, available: false, donation_count: 8, last_donated_at: '2024-10-01' },
  { id: 4, name: 'Sunita Patil', blood_group: 'B+', age: 27, distance_km: 3.6, available: true, donation_count: 1, phone: '+91 9123456789', last_donated_at: '2024-05-10' },
  { id: 5, name: 'Manish Joshi', blood_group: 'AB-', age: 35, distance_km: 4.1, available: false, donation_count: 12, last_donated_at: '2024-11-01' },
  { id: 6, name: 'Kavita Rao', blood_group: 'O-', age: 29, distance_km: 4.8, available: true, donation_count: 7, phone: '+91 9345678901', last_donated_at: '2024-08-25' },
  { id: 7, name: 'Deepak Verma', blood_group: 'A-', age: 31, distance_km: 5.3, available: true, donation_count: 3, phone: '+91 9456789012', last_donated_at: '2024-06-14' },
  { id: 8, name: 'Anita Singh', blood_group: 'B-', age: 26, distance_km: 6.0, available: true, donation_count: 4, phone: '+91 9567890123', last_donated_at: '2024-09-30' },
]

export default function DonorsPage() {
  const [search, setSearch] = useState('')
  const [bloodGroup, setBloodGroup] = useState('All')
  const [radius, setRadius] = useState('10 km')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [form, setForm] = useState({ name: '', blood_group: 'O+', age: '', last_donated_at: '', available: true, medical_conditions: '' })
  const [submitting, setSubmitting] = useState(false)

  const filtered = DEMO_DONORS.filter(d => {
    if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false
    if (bloodGroup !== 'All' && d.blood_group !== bloodGroup) return false
    if (availableOnly && !d.available) return false
    return true
  })

  const handleRegister = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1200))
    setSubmitting(false)
    setShowRegister(false)
    toast.success('Registered as blood donor! You will be verified shortly.')
  }

  const handleCall = (donor) => {
    if (donor.phone) window.location.href = `tel:${donor.phone}`
    else toast.error('Phone number not available')
  }

  const handleRequest = (donor) => {
    toast.success(`Request sent to ${donor.name}!`)
  }

  return (
    <div className="p-6 space-y-6 max-w-screen-xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Droplets className="w-5 h-5 text-red-400" />
            <h1 className="text-2xl font-black text-white">Blood Donors</h1>
          </div>
          <p className="text-sm text-gray-500">Find and connect with verified blood donors near you</p>
        </div>
        <button onClick={() => setShowRegister(true)} className="btn-primary gap-2">
          <Plus className="w-4 h-4" />Register as Donor
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Donors" value="2,847" icon={Droplets} color="red" />
        <StatCard label="Available Now" value="1,203" icon={CheckCircle} color="green" delta="42% of total" deltaType="up" />
        <StatCard label="Requests Today" value="342" icon={Send} color="amber" />
        <StatCard label="Match Rate" value="98%" icon={CheckCircle} color="cyan" delta="AI-powered" deltaType="up" />
      </div>

      {/* Search & Filters */}
      <div className="glass-card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search donor name…"
            className="input-field pl-10 h-10 text-sm" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {BLOOD_GROUPS.map(bg => (
            <button key={bg} onClick={() => setBloodGroup(bg)}
              className={clsx('px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
                bloodGroup === bg ? 'bg-red-500/15 border-red-500/40 text-red-400' : 'border-white/[0.07] text-gray-500 hover:text-gray-300 hover:border-white/[0.12]')}>
              {bg}
            </button>
          ))}
        </div>
        <select value={radius} onChange={e => setRadius(e.target.value)} className="input-field w-28 h-10 text-sm">
          {RADII.map(r => <option key={r}>{r}</option>)}
        </select>
        <Toggle checked={availableOnly} onChange={setAvailableOnly} label="Available only" />
      </div>

      {/* AI Rank badge */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400">{filtered.length} donors found</span>
        <span className="text-[10px] bg-purple-500/15 border border-purple-500/25 text-purple-400 px-2.5 py-1 rounded-full font-bold">🤖 AI Ranked by distance + availability + history</span>
      </div>

      {/* Donor grid */}
      <div className="grid lg:grid-cols-2 gap-3">
        {filtered.map((d, i) => (
          <BloodDonorCard key={d.id} donor={d} index={i} onCall={handleCall} onRequest={handleRequest} />
        ))}
      </div>

      {/* Register Modal */}
      <Modal open={showRegister} onClose={() => setShowRegister(false)} title="Register as Blood Donor" size="md">
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Full Name</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" required className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Blood Group</label>
              <select value={form.blood_group} onChange={e => setForm({ ...form, blood_group: e.target.value })} className="input-field">
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => <option key={bg}>{bg}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Age</label>
              <input type="number" min="18" max="65" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} placeholder="25" required className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Last Donation Date</label>
            <input type="date" value={form.last_donated_at} onChange={e => setForm({ ...form, last_donated_at: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Medical Conditions (if any)</label>
            <input value={form.medical_conditions} onChange={e => setForm({ ...form, medical_conditions: e.target.value })} placeholder="None" className="input-field" />
          </div>
          <Toggle checked={form.available} onChange={v => setForm({ ...form, available: v })} label="Available for donation now" description="Toggle your live availability status" />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowRegister(false)} className="btn-ghost flex-1">Cancel</button>
            <Button type="submit" variant="primary" loading={submitting} className="flex-1">Register Donor</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
