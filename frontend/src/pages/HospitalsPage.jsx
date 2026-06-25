import { useState } from 'react'
import { motion } from 'framer-motion'
import { Building2, Bed, Wind, Droplets, Phone, MapPin, Edit, Check } from 'lucide-react'
import { StatCard, Badge, Toggle, Modal, Button, ProgressBar } from '@/components/ui'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const HOSPITALS = [
  { id: 1, name: 'City General Hospital', address: 'Dharampeth, Nagpur', distance_km: 0.8, icu_total: 16, icu_available: 4, beds_total: 40, beds_available: 12, oxygen_available: true, blood_bank: true, ventilators_free: 3, helipad: false, is_open: true, phone: '+91 712 2345678', specialties: ['Emergency', 'Trauma', 'ICU', 'Cardiology'] },
  { id: 2, name: 'Apollo Emergency Center', address: 'Sitabuldi, Nagpur', distance_km: 1.9, icu_total: 12, icu_available: 1, beds_total: 30, beds_available: 3, oxygen_available: false, blood_bank: false, ventilators_free: 1, helipad: false, is_open: true, phone: '+91 712 3456789', specialties: ['Emergency', 'Orthopedics', 'Neurology'] },
  { id: 3, name: 'AIIMS Trauma Center', address: 'Sadar, Nagpur', distance_km: 3.2, icu_total: 24, icu_available: 12, beds_total: 80, beds_available: 34, oxygen_available: true, blood_bank: true, ventilators_free: 8, helipad: true, is_open: true, phone: '+91 712 4567890', specialties: ['Trauma', 'Surgery', 'ICU', 'Burns', 'Neuro'] },
  { id: 4, name: 'Indira Gandhi Hospital', address: 'Itwari, Nagpur', distance_km: 4.1, icu_total: 8, icu_available: 6, beds_total: 50, beds_available: 22, oxygen_available: true, blood_bank: true, ventilators_free: 4, helipad: false, is_open: true, phone: '+91 712 5678901', specialties: ['General', 'Maternity', 'Pediatrics'] },
]

function BedGrid({ total, available, icu_total, icu_available }) {
  const beds = Array.from({ length: Math.min(total, 32) }, (_, i) => {
    if (i < icu_total) return i < (icu_total - icu_available) ? 'icu-occ' : 'icu'
    const gOcc = (total - available) - (icu_total - icu_available)
    const gIdx = i - icu_total
    return gIdx < gOcc ? 'occupied' : 'available'
  })

  const cellClass = { available: 'bed-available', occupied: 'bed-occupied', icu: 'bed-icu', 'icu-occ': 'bg-amber-800/30 border border-amber-900/40 rounded h-7' }

  return (
    <div>
      <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(8, 1fr)' }}>
        {beds.map((type, i) => <div key={i} className={cellClass[type]} title={type} />)}
      </div>
      <div className="flex gap-4 mt-2 text-[10px] text-gray-500">
        <span><span className="inline-block w-2 h-2 rounded-sm bg-green-500/30 border border-green-500/40 mr-1" />Available ({available})</span>
        <span><span className="inline-block w-2 h-2 rounded-sm bg-red-500/20 border border-red-500/25 mr-1" />Occupied ({total - available})</span>
        <span><span className="inline-block w-2 h-2 rounded-sm bg-amber-500/25 border border-amber-500/35 mr-1" />ICU ({icu_available} free)</span>
      </div>
    </div>
  )
}

export default function HospitalsPage() {
  const [updateModal, setUpdateModal] = useState(false)
  const [selectedHospital, setSelectedHospital] = useState(null)
  const [form, setForm] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const openUpdate = (h) => { setSelectedHospital(h); setForm({ icu_available: h.icu_available, beds_available: h.beds_available, oxygen_available: h.oxygen_available, blood_bank: h.blood_bank }); setUpdateModal(true) }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1000))
    setSubmitting(false)
    setUpdateModal(false)
    toast.success('Hospital availability updated!')
  }

  return (
    <div className="p-6 space-y-6 max-w-screen-xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-5 h-5 text-green-400" />
            <h1 className="text-2xl font-black text-white">Hospitals</h1>
          </div>
          <p className="text-sm text-gray-500">Live bed availability, ICU status and emergency services</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Connected Hospitals" value="89" icon={Building2} color="green" />
        <StatCard label="Total ICU Beds Free" value="23" icon={Bed} color="amber" delta="Across all hospitals" />
        <StatCard label="With O₂ Stock" value="67" icon={Wind} color="cyan" />
        <StatCard label="With Blood Bank" value="52" icon={Droplets} color="red" />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {HOSPITALS.map((h, i) => {
          const icuColor = h.icu_available > 4 ? 'text-green-400' : h.icu_available > 0 ? 'text-amber-400' : 'text-red-400'
          const bedsColor = h.beds_available > 10 ? 'text-green-400' : h.beds_available > 3 ? 'text-amber-400' : 'text-red-400'
          return (
            <motion.div key={h.id} className="glass-card p-5 space-y-4"
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-green-500/15 border border-green-500/25 flex items-center justify-center text-2xl flex-shrink-0">🏥</div>
                  <div>
                    <p className="text-base font-bold text-white">{h.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <MapPin className="w-3 h-3 text-gray-600" />
                      <p className="text-xs text-gray-500">{h.address} · {h.distance_km} km</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge status={h.is_open ? 'available' : 'offline'}>{h.is_open ? '24/7 Open' : 'Closed'}</Badge>
                  <button onClick={() => openUpdate(h)} className="btn-ghost text-xs gap-1.5 py-1.5 px-2.5">
                    <Edit className="w-3 h-3" />Update
                  </button>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-3">
                <div className="text-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <p className={clsx('text-2xl font-black', icuColor)}>{h.icu_available}</p>
                  <p className="text-[10px] text-gray-600 mt-0.5">ICU Free</p>
                </div>
                <div className="text-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <p className={clsx('text-2xl font-black', bedsColor)}>{h.beds_available}</p>
                  <p className="text-[10px] text-gray-600 mt-0.5">Beds Free</p>
                </div>
                <div className="text-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <p className={clsx('text-2xl font-black', h.ventilators_free > 0 ? 'text-cyan-400' : 'text-red-400')}>{h.ventilators_free}</p>
                  <p className="text-[10px] text-gray-600 mt-0.5">Ventilators</p>
                </div>
                <div className="text-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <p className={clsx('text-xl font-black', h.oxygen_available ? 'text-cyan-400' : 'text-red-400')}>{h.oxygen_available ? '✓' : '✗'}</p>
                  <p className="text-[10px] text-gray-600 mt-0.5">Oxygen</p>
                </div>
              </div>

              {/* Bed grid */}
              <div>
                <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">Bed Availability</p>
                <BedGrid total={h.beds_total} available={h.beds_available} icu_total={h.icu_total} icu_available={h.icu_available} />
              </div>

              {/* Occupancy bars */}
              <div className="space-y-2">
                <ProgressBar value={h.icu_total - h.icu_available} max={h.icu_total} color={h.icu_available < 3 ? 'red' : 'amber'} label={`ICU Occupancy (${h.icu_total - h.icu_available}/${h.icu_total})`} showPercent />
                <ProgressBar value={h.beds_total - h.beds_available} max={h.beds_total} color={h.beds_available < 5 ? 'red' : 'green'} label={`General Beds (${h.beds_total - h.beds_available}/${h.beds_total})`} showPercent />
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                <div className="flex gap-2 flex-wrap">
                  {h.specialties.slice(0, 3).map(s => (
                    <span key={s} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/[0.07] text-[10px] text-gray-500">{s}</span>
                  ))}
                  {h.helipad && <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] text-blue-400">🚁 Helipad</span>}
                  {h.blood_bank && <span className="px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-[10px] text-red-400">🩸 Blood Bank</span>}
                </div>
                <button onClick={() => window.location.href = `tel:${h.phone}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-500/10 border border-green-500/25 text-green-400 text-xs font-bold hover:bg-green-500/20 transition-all">
                  <Phone className="w-3 h-3" />Call
                </button>
              </div>
            </motion.div>
          )
        })}
      </div>

      <Modal open={updateModal} onClose={() => setUpdateModal(false)} title={`Update — ${selectedHospital?.name}`} size="sm">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">ICU Beds Free</label>
              <input type="number" min="0" value={form.icu_available || ''} onChange={e => setForm({ ...form, icu_available: +e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">General Beds Free</label>
              <input type="number" min="0" value={form.beds_available || ''} onChange={e => setForm({ ...form, beds_available: +e.target.value })} className="input-field" />
            </div>
          </div>
          <Toggle checked={form.oxygen_available || false} onChange={v => setForm({ ...form, oxygen_available: v })} label="Oxygen Available" />
          <Toggle checked={form.blood_bank || false} onChange={v => setForm({ ...form, blood_bank: v })} label="Blood Bank Stocked" />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setUpdateModal(false)} className="btn-ghost flex-1">Cancel</button>
            <Button type="submit" variant="success" loading={submitting} className="flex-1">
              <Check className="w-4 h-4" />Update
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
