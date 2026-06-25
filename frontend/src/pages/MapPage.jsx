import { useState } from 'react'
import { motion } from 'framer-motion'
import { Navigation, Filter, Phone, Send, MapPin, Search } from 'lucide-react'
import LiveMap from '@/components/map/LiveMap'
import { useGeolocation } from '@/hooks/useGeolocation'
import { Badge } from '@/components/ui'
import { clsx } from 'clsx'

const DEMO_RESOURCES = [
  { id: 1, type: 'blood', name: 'Arjun Mehta (O+)', distance_km: 1.2, available: true, lat: 21.152, lng: 79.095 },
  { id: 2, type: 'blood', name: 'Priya Sharma (O+)', distance_km: 2.1, available: true, lat: 21.148, lng: 79.088 },
  { id: 3, type: 'ambulance', name: 'MH-31-AB-2201', distance_km: 2.3, eta_minutes: 6, available: true, lat: 21.143, lng: 79.092 },
  { id: 4, type: 'ambulance', name: 'MH-31-XY-4502', distance_km: 3.1, eta_minutes: 9, available: true, lat: 21.150, lng: 79.100 },
  { id: 5, type: 'hospital', name: 'City General Hospital', distance_km: 0.8, available: true, lat: 21.146, lng: 79.093 },
  { id: 6, type: 'hospital', name: 'AIIMS Trauma Center', distance_km: 3.2, available: true, lat: 21.136, lng: 79.096 },
  { id: 7, type: 'oxygen', name: 'MedGas Suppliers', distance_km: 1.8, available: true, lat: 21.149, lng: 79.086 },
  { id: 8, type: 'police', name: 'Dharampeth Police', distance_km: 1.1, available: true, lat: 21.155, lng: 79.080 },
  { id: 9, type: 'fire', name: 'Central Fire Station', distance_km: 2.6, available: true, lat: 21.140, lng: 79.099 },
  { id: 10, type: 'volunteer', name: 'Relief Corps Unit 3', distance_km: 0.9, available: true, lat: 21.147, lng: 79.090 },
]

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'blood', label: '🩸 Blood' },
  { id: 'ambulance', label: '🚑 Ambulance' },
  { id: 'hospital', label: '🏥 Hospital' },
  { id: 'oxygen', label: '🫁 Oxygen' },
  { id: 'police', label: '👮 Police' },
  { id: 'fire', label: '🔥 Fire' },
  { id: 'volunteer', label: '🤝 Volunteer' },
]

export function MapPage() {
  const { location } = useGeolocation()
  const [activeFilter, setActiveFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const filtered = activeFilter === 'all' ? DEMO_RESOURCES : DEMO_RESOURCES.filter(r => r.type === activeFilter)

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col">
      {/* Filter bar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] overflow-x-auto">
        {FILTERS.map(f => (
          <button key={f.id} onClick={() => setActiveFilter(f.id)}
            className={clsx('flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all',
              activeFilter === f.id ? 'bg-white/10 border-white/20 text-white' : 'bg-white/[0.03] border-white/[0.07] text-gray-500 hover:text-gray-300')}>
            {f.label}
          </button>
        ))}
        <div className="ml-auto flex-shrink-0 flex items-center gap-2 text-xs text-gray-500">
          <span className="live-dot" />{filtered.length} resources
        </div>
      </div>

      {/* Map + sidebar */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 p-3">
          <LiveMap resources={filtered} userLocation={location || { lat: 21.1458, lng: 79.0882 }}
            activeFilter={activeFilter} onMarkerClick={setSelected} height="100%" className="rounded-xl" />
        </div>

        {/* Sidebar list */}
        <div className="w-80 border-l border-white/[0.06] overflow-y-auto scrollable p-3 space-y-2">
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest px-1 mb-3">Nearby Resources</p>
          {filtered.map((r, i) => (
            <motion.div key={r.id} onClick={() => setSelected(r)}
              className={clsx('p-3 rounded-xl border cursor-pointer transition-all', selected?.id === r.id ? 'border-cyan-500/40 bg-cyan-500/8' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12]')}
              initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-sm font-semibold text-white truncate pr-2">{r.name}</p>
                <Badge status={r.available ? 'available' : 'busy'}>{r.available ? 'Live' : 'Busy'}</Badge>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Navigation className="w-3 h-3 text-cyan-400" />{r.distance_km} km</span>
                {r.eta_minutes && <span className="text-cyan-400 font-semibold">ETA {r.eta_minutes} min</span>}
              </div>
              <div className="flex gap-2 mt-2">
                <button className="flex-1 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-400 font-semibold hover:bg-green-500/20 transition-colors flex items-center justify-center gap-1">
                  <Phone className="w-3 h-3" />Call
                </button>
                <button className="flex-1 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-400 font-semibold hover:bg-cyan-500/20 transition-colors flex items-center justify-center gap-1">
                  <Send className="w-3 h-3" />Request
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
