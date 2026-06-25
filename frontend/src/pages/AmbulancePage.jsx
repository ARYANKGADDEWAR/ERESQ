import { useState } from 'react'
import { motion } from 'framer-motion'
import { Ambulance, MapPin, Clock, CheckCircle, Navigation, Phone, ToggleLeft } from 'lucide-react'
import { StatCard, Badge, Toggle, ProgressBar } from '@/components/ui'
import { AmbulanceCard } from '@/components/dashboard/ResourceCards'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const DEMO_AMBULANCES = [
  { id: 1, vehicle_no: 'MH-31-AB-2201', name: 'MH-31-AB-2201', driver_name: 'Ramesh Kumar', distance_km: 2.3, eta_minutes: 6, status: 'available', lat: 21.143, lng: 79.092, trips_today: 7 },
  { id: 2, vehicle_no: 'MH-31-XY-4502', name: 'MH-31-XY-4502', driver_name: 'Suresh Patil', distance_km: 3.1, eta_minutes: 9, status: 'available', lat: 21.150, lng: 79.100, trips_today: 4 },
  { id: 3, vehicle_no: 'MH-31-ZA-7801', name: 'MH-31-ZA-7801', driver_name: 'Pradeep Singh', distance_km: 4.2, status: 'busy', lat: 21.138, lng: 79.085, trips_today: 9 },
  { id: 4, vehicle_no: 'MH-31-QP-1234', name: 'MH-31-QP-1234', driver_name: 'Vijay More', distance_km: 6.1, status: 'offline', lat: null, lng: null, trips_today: 2 },
  { id: 5, vehicle_no: 'MH-31-BC-5678', name: 'MH-31-BC-5678', driver_name: 'Anil Desai', distance_km: 2.9, eta_minutes: 8, status: 'available', lat: 21.155, lng: 79.088, trips_today: 6 },
]

const PENDING_REQUEST = {
  patient: 'Sunita Deshpande',
  location: 'Dharampeth, Nagpur',
  blood_group: 'O+',
  emergency: 'Cardiac arrest',
  distance: '2.3 km',
  eta: '6 min',
}

export default function AmbulancePage() {
  const [driverAvailable, setDriverAvailable] = useState(true)
  const [requestStatus, setRequestStatus] = useState('pending') // pending | accepted | declined
  const [etaProgress] = useState(65)

  const handleAccept = () => {
    setRequestStatus('accepted')
    toast.success('Request accepted! Navigate to patient location.')
  }

  const handleDecline = () => {
    setRequestStatus('declined')
    toast('Request declined.', { icon: '⚠️' })
  }

  return (
    <div className="p-6 space-y-6 max-w-screen-xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Ambulance className="w-5 h-5 text-blue-400" />
            <h1 className="text-2xl font-black text-white">Ambulance Module</h1>
          </div>
          <p className="text-sm text-gray-500">Live GPS tracking and dispatch management</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Fleet" value="312" icon={Ambulance} color="blue" />
        <StatCard label="Available Now" value="247" icon={CheckCircle} color="green" delta="79% operational" deltaType="up" />
        <StatCard label="En Route" value="48" icon={Navigation} color="amber" />
        <StatCard label="Trips Today" value="1,204" icon={Clock} color="cyan" delta="↑ 8% vs yesterday" deltaType="up" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Live Tracking Card */}
        <div className="space-y-4">
          <div className="glass-card p-5 border border-amber-500/20">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-bold text-white">Active Trip — MH-31-AB-2201</p>
              <Badge status="active">En Route</Badge>
            </div>
            <div className="flex items-start gap-6 mb-4">
              <div>
                <p className="text-5xl font-black text-cyan-400 tracking-tight">6</p>
                <p className="text-xs text-gray-500 mt-1">minutes ETA</p>
              </div>
              <div className="flex-1 space-y-3">
                <div><p className="text-[11px] text-gray-500 uppercase tracking-wide">Distance</p><p className="text-base font-bold text-white">2.3 km remaining</p></div>
                <div><p className="text-[11px] text-gray-500 uppercase tracking-wide">Driver</p><p className="text-base font-bold text-white">Ramesh Kumar</p></div>
                <div><p className="text-[11px] text-gray-500 uppercase tracking-wide">Patient</p><p className="text-base font-bold text-white">Sunita Deshpande</p></div>
              </div>
            </div>
            <ProgressBar value={etaProgress} color="cyan" label="Journey progress" showPercent />
            <div className="flex justify-between text-xs text-gray-600 mt-1.5">
              <span>Departed: 2:41 PM</span><span>Arriving: ~2:47 PM</span>
            </div>
            <div className="flex gap-3 mt-4">
              <button className="btn-ghost flex-1 text-xs gap-1.5"><Phone className="w-3.5 h-3.5" />Call Driver</button>
              <button className="btn-ghost flex-1 text-xs gap-1.5"><MapPin className="w-3.5 h-3.5" />Track Live</button>
            </div>
          </div>

          {/* Driver Panel */}
          <div className="glass-card p-5">
            <p className="section-header">Driver Dashboard</p>
            <div className="space-y-4">
              <Toggle checked={driverAvailable} onChange={setDriverAvailable}
                label="Accept new requests" description="Toggle your availability for incoming SOS calls" />

              {requestStatus === 'pending' && (
                <motion.div className="p-4 rounded-xl bg-cyan-500/8 border border-cyan-500/20" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="flex items-start justify-between mb-3">
                    <p className="text-sm font-bold text-white">Incoming Request</p>
                    <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse mt-1" />
                  </div>
                  <div className="space-y-1.5 mb-4 text-xs text-gray-400">
                    <p><span className="text-gray-500">Patient:</span> <span className="text-white font-semibold">{PENDING_REQUEST.patient}</span></p>
                    <p><span className="text-gray-500">Location:</span> {PENDING_REQUEST.location}</p>
                    <p><span className="text-gray-500">Emergency:</span> <span className="text-red-400 font-semibold">{PENDING_REQUEST.emergency}</span></p>
                    <p><span className="text-gray-500">Distance:</span> {PENDING_REQUEST.distance} · <span className="text-cyan-400">ETA {PENDING_REQUEST.eta}</span></p>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={handleAccept} className="flex-1 py-2 rounded-xl bg-green-500/15 border border-green-500/30 text-green-400 text-xs font-bold hover:bg-green-500/25 transition-all flex items-center justify-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" />Accept
                    </button>
                    <button onClick={handleDecline} className="flex-1 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-all">
                      Decline
                    </button>
                  </div>
                </motion.div>
              )}
              {requestStatus === 'accepted' && (
                <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/25 text-xs text-green-400 font-semibold">
                  ✓ Request accepted. Navigation started.
                </div>
              )}
              {requestStatus === 'declined' && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/[0.07] text-xs text-gray-500">
                  Request declined. Waiting for next assignment.
                </div>
              )}

              <div className="pt-2 border-t border-white/[0.06]">
                <p className="text-xs text-gray-500 mb-2">Today's Performance</p>
                <div className="grid grid-cols-3 gap-3">
                  {[{ label: 'Trips', v: '7', c: 'text-cyan-400' }, { label: 'Accepted', v: '7', c: 'text-green-400' }, { label: 'Declined', v: '0', c: 'text-red-400' }].map(s => (
                    <div key={s.label} className="text-center p-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <p className={clsx('text-xl font-black', s.c)}>{s.v}</p>
                      <p className="text-[10px] text-gray-600 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fleet table */}
        <div className="glass-card p-5">
          <p className="section-header">Fleet Status</p>
          <div className="space-y-3">
            {DEMO_AMBULANCES.map((amb, i) => (
              <motion.div key={amb.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.10] transition-all"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center text-base border flex-shrink-0',
                  amb.status === 'available' ? 'bg-green-500/15 border-green-500/25' :
                  amb.status === 'busy' ? 'bg-amber-500/15 border-amber-500/25' : 'bg-white/5 border-white/10')}>
                  🚑
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-xs font-bold text-white font-mono">{amb.vehicle_no}</p>
                    <Badge status={amb.status}>{amb.status}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-gray-500">
                    <span>{amb.driver_name}</span>
                    {amb.distance_km && <span className="text-cyan-400">{amb.distance_km} km</span>}
                    {amb.eta_minutes && <span className="text-green-400">ETA {amb.eta_minutes}m</span>}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-white">{amb.trips_today}</p>
                  <p className="text-[10px] text-gray-600">trips</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Nearby Ambulances list */}
      <div>
        <p className="section-header">Nearby Ambulances (AI-Ranked)</p>
        <div className="grid lg:grid-cols-2 gap-3">
          {DEMO_AMBULANCES.filter(a => a.status !== 'offline').map((a, i) => (
            <AmbulanceCard key={a.id} ambulance={a} index={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
