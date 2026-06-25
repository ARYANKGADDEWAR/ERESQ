import { motion } from 'framer-motion'
import { Phone, Send, MapPin, Clock, Star, Navigation } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { clsx } from 'clsx'

function DistanceBadge({ km }) {
  const color = km < 2 ? 'text-green-400' : km < 5 ? 'text-amber-400' : 'text-gray-400'
  return (
    <span className={clsx('flex items-center gap-1 text-xs font-semibold', color)}>
      <Navigation className="w-3 h-3" />
      {km.toFixed(1)} km
    </span>
  )
}

export function BloodDonorCard({ donor, onCall, onRequest, index = 0 }) {
  const bloodColors = {
    'O+': 'text-red-400 bg-red-500/15 border-red-500/30',
    'O-': 'text-red-300 bg-red-500/10 border-red-500/20',
    'A+': 'text-orange-400 bg-orange-500/15 border-orange-500/30',
    'A-': 'text-orange-300 bg-orange-500/10 border-orange-500/20',
    'B+': 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    'B-': 'text-amber-300 bg-amber-500/10 border-amber-500/20',
    'AB+': 'text-purple-400 bg-purple-500/15 border-purple-500/30',
    'AB-': 'text-purple-300 bg-purple-500/10 border-purple-500/20',
  }
  const bg = bloodColors[donor.blood_group] || 'text-gray-400 bg-white/10 border-white/10'

  return (
    <motion.div
      className="resource-card group"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className="flex items-center gap-3">
        {/* Blood group badge */}
        <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center border font-black text-sm flex-shrink-0', bg)}>
          {donor.blood_group}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-semibold text-white truncate">{donor.name}</p>
            <Badge status={donor.available ? 'available' : 'busy'}>
              {donor.available ? 'Available' : 'Busy'}
            </Badge>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <DistanceBadge km={donor.distance_km || 0} />
            <span className="text-xs text-gray-500">Age {donor.age}</span>
            <span className="text-xs text-gray-500">Donated {donor.donation_count || 0}×</span>
          </div>
          {donor.last_donated_at && (
            <p className="text-[11px] text-gray-600 mt-0.5 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Last donated {new Date(donor.last_donated_at).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onCall?.(donor)}
            className="w-8 h-8 rounded-xl bg-green-500/15 hover:bg-green-500/25 border border-green-500/25 flex items-center justify-center text-green-400 transition-all"
            title="Call donor"
          >
            <Phone className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onRequest?.(donor)}
            className="w-8 h-8 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/25 flex items-center justify-center text-red-400 transition-all"
            title="Request blood"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export function AmbulanceCard({ ambulance, onRequest, index = 0 }) {
  const statusColor = {
    available: 'text-green-400 bg-green-500/15 border-green-500/25',
    busy: 'text-amber-400 bg-amber-500/15 border-amber-500/25',
    offline: 'text-gray-500 bg-white/5 border-white/10',
  }
  const sc = statusColor[ambulance.status] || statusColor.offline

  return (
    <motion.div className="resource-card group" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <div className="flex items-center gap-3">
        <div className={clsx('w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0', sc)}>
          <span className="text-xl">🚑</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-semibold text-white truncate font-mono">{ambulance.vehicle_no}</p>
            <Badge status={ambulance.status}>{ambulance.status}</Badge>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <DistanceBadge km={ambulance.distance_km || 0} />
            {ambulance.eta_minutes && (
              <span className="flex items-center gap-1 text-xs font-semibold text-cyan-400">
                <Clock className="w-3 h-3" />ETA {ambulance.eta_minutes} min
              </span>
            )}
          </div>
          <p className="text-[11px] text-gray-500 mt-0.5">Driver: {ambulance.driver_name}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onRequest?.(ambulance)} className="w-8 h-8 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/25 flex items-center justify-center text-blue-400 transition-all">
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export function HospitalCard({ hospital, onClick, index = 0 }) {
  const icuColor = hospital.icu_available > 4 ? 'text-green-400' : hospital.icu_available > 0 ? 'text-amber-400' : 'text-red-400'
  return (
    <motion.div className="resource-card cursor-pointer" onClick={() => onClick?.(hospital)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl bg-green-500/15 border border-green-500/25 flex items-center justify-center flex-shrink-0 text-xl">🏥</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-semibold text-white truncate">{hospital.name}</p>
            <Badge status={hospital.is_open ? 'available' : 'offline'}>{hospital.is_open ? '24/7' : 'Closed'}</Badge>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <DistanceBadge km={hospital.distance_km || 0} />
          </div>
          <div className="flex gap-4 mt-2">
            <div className="text-center">
              <p className={clsx('text-sm font-black', icuColor)}>{hospital.icu_available ?? '—'}</p>
              <p className="text-[10px] text-gray-600">ICU</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-black text-gray-300">{hospital.beds_available ?? '—'}</p>
              <p className="text-[10px] text-gray-600">Beds</p>
            </div>
            <div className="text-center">
              <p className={clsx('text-sm font-black', hospital.oxygen_available ? 'text-cyan-400' : 'text-red-400')}>
                {hospital.oxygen_available ? '✓' : '✗'}
              </p>
              <p className="text-[10px] text-gray-600">O₂</p>
            </div>
            <div className="text-center">
              <p className={clsx('text-sm font-black', hospital.blood_bank ? 'text-red-400' : 'text-gray-500')}>
                {hospital.blood_bank ? '✓' : '—'}
              </p>
              <p className="text-[10px] text-gray-600">Blood</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function OxygenCard({ supplier, onRequest, index = 0 }) {
  const stockColor = supplier.stock > 10 ? 'text-green-400' : supplier.stock > 3 ? 'text-amber-400' : 'text-red-400'
  return (
    <motion.div className="resource-card group" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center flex-shrink-0 text-xl">🫁</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-semibold text-white truncate">{supplier.business_name}</p>
            <Badge status={supplier.stock > 0 ? 'available' : 'offline'}>{supplier.stock > 0 ? 'In Stock' : 'Out'}</Badge>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <DistanceBadge km={supplier.distance_km || 0} />
            <span className={clsx('text-xs font-bold', stockColor)}>{supplier.stock} units</span>
            <span className="text-xs text-gray-500">₹{supplier.price_per_unit}/cyl</span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            {supplier.delivery_available && (
              <span className="text-[11px] text-cyan-400 font-medium">🚚 Delivery available</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onRequest?.(supplier)} className="w-8 h-8 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 flex items-center justify-center text-cyan-400 transition-all">
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}
