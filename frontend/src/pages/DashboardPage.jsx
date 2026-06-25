import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Droplets, Ambulance, Building2, Wind, ShieldCheck, Flame,
  HeartHandshake, Zap, MapPin, Activity, Clock, TrendingUp,
  Phone, Navigation, Star, RefreshCw
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useGeolocation } from '@/hooks/useGeolocation'
import { resourceAPI } from '@/services/api'
import { StatCard, Badge, Card, EmptyState, Spinner } from '@/components/ui'
import { BloodDonorCard, AmbulanceCard, HospitalCard, OxygenCard } from '@/components/dashboard/ResourceCards'
import LiveMap from '@/components/map/LiveMap'
import { clsx } from 'clsx'

const RESOURCE_TYPES = [
  { id: 'all', label: 'All', icon: Activity },
  { id: 'blood', label: 'Blood', icon: Droplets, color: 'text-red-400' },
  { id: 'ambulance', label: 'Ambulance', icon: Ambulance, color: 'text-blue-400' },
  { id: 'hospital', label: 'Hospital', icon: Building2, color: 'text-green-400' },
  { id: 'oxygen', label: 'Oxygen', icon: Wind, color: 'text-cyan-400' },
  { id: 'police', label: 'Police', icon: ShieldCheck, color: 'text-purple-400' },
  { id: 'fire', label: 'Fire', icon: Flame, color: 'text-orange-400' },
  { id: 'volunteer', label: 'Volunteer', icon: HeartHandshake, color: 'text-teal-400' },
]

// Demo resource data
const DEMO_RESOURCES = [
  { id: 1, type: 'blood', name: 'Arjun Mehta', blood_group: 'O+', age: 28, distance_km: 1.2, available: true, donation_count: 5, lat: 21.152, lng: 79.095, phone: '+91 9876543210' },
  { id: 2, type: 'blood', name: 'Priya Sharma', blood_group: 'O+', age: 24, distance_km: 2.1, available: true, donation_count: 2, lat: 21.148, lng: 79.088, phone: '+91 9234567890' },
  { id: 3, type: 'blood', name: 'Rohan Gupta', blood_group: 'A+', age: 32, distance_km: 2.9, available: false, donation_count: 8, lat: 21.140, lng: 79.098 },
  { id: 4, type: 'blood', name: 'Sunita Patil', blood_group: 'B+', age: 27, distance_km: 3.6, available: true, donation_count: 1, lat: 21.155, lng: 79.080 },
  { id: 5, type: 'ambulance', name: 'MH-31-AB-2201', vehicle_no: 'MH-31-AB-2201', driver_name: 'Ramesh Kumar', distance_km: 2.3, eta_minutes: 6, status: 'available', lat: 21.143, lng: 79.092 },
  { id: 6, type: 'ambulance', name: 'MH-31-XY-4502', vehicle_no: 'MH-31-XY-4502', driver_name: 'Suresh Patil', distance_km: 3.1, eta_minutes: 9, status: 'available', lat: 21.150, lng: 79.100 },
  { id: 7, type: 'ambulance', name: 'MH-31-ZA-7801', vehicle_no: 'MH-31-ZA-7801', driver_name: 'Pradeep Singh', distance_km: 4.2, status: 'busy', lat: 21.138, lng: 79.085 },
  { id: 8, type: 'hospital', name: 'City General Hospital', distance_km: 0.8, icu_available: 4, beds_available: 12, oxygen_available: true, blood_bank: true, is_open: true, lat: 21.146, lng: 79.093 },
  { id: 9, type: 'hospital', name: 'Apollo Emergency Center', distance_km: 1.9, icu_available: 1, beds_available: 3, oxygen_available: false, blood_bank: false, is_open: true, lat: 21.154, lng: 79.082 },
  { id: 10, type: 'hospital', name: 'AIIMS Trauma Center', distance_km: 3.2, icu_available: 12, beds_available: 34, oxygen_available: true, blood_bank: true, is_open: true, lat: 21.136, lng: 79.096 },
  { id: 11, type: 'oxygen', name: 'MedGas Suppliers', business_name: 'MedGas Suppliers', stock: 12, price_per_unit: 800, delivery_available: true, distance_km: 1.8, lat: 21.149, lng: 79.086 },
  { id: 12, type: 'oxygen', name: 'OxyFast Services', business_name: 'OxyFast Services', stock: 4, price_per_unit: 750, delivery_available: true, distance_km: 2.4, lat: 21.142, lng: 79.099 },
  { id: 13, type: 'oxygen', name: 'AirCare Medical', business_name: 'AirCare Medical', stock: 28, price_per_unit: 850, delivery_available: false, distance_km: 3.7, lat: 21.157, lng: 79.091 },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const { location, loading: geoLoading } = useGeolocation()
  const [activeType, setActiveType] = useState('all')
  const [resources] = useState(DEMO_RESOURCES)
  const [selectedResource, setSelectedResource] = useState(null)
  const [showMap, setShowMap] = useState(false)

  const filtered = activeType === 'all' ? resources : resources.filter(r => r.type === activeType)
  const donors = resources.filter(r => r.type === 'blood').slice(0, 4)
  const ambulances = resources.filter(r => r.type === 'ambulance').slice(0, 3)
  const hospitals = resources.filter(r => r.type === 'hospital').slice(0, 3)

  const handleCall = (resource) => {
    if (resource.phone) window.location.href = `tel:${resource.phone}`
  }

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'},{' '}
            <span className="text-gradient-red">{user?.name?.split(' ')[0] || 'User'}</span>
          </h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <MapPin className="w-3 h-3 text-cyan-400" />
              {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : geoLoading ? 'Detecting location…' : 'Location unavailable'}
            </span>
            {location && <span className="flex items-center gap-1 text-xs text-green-400 font-semibold"><span className="live-dot" />GPS Active</span>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowMap(!showMap)} className={clsx('btn-ghost gap-2 text-sm', showMap && 'border-cyan-500/30 text-cyan-400')}>
            <Navigation className="w-4 h-4" />{showMap ? 'Hide Map' : 'Show Map'}
          </button>
          <Link to="/sos" className="btn-primary gap-2 animate-glow-red">
            <Zap className="w-4 h-4" />SOS Emergency
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Donors Nearby" value={donors.filter(d => d.available).length} icon={Droplets} color="red" delta="3 O+ available" deltaType="up" />
        <StatCard label="Nearest Ambulance" value="2.3 km" icon={Ambulance} color="blue" sublabel="ETA 6 minutes" />
        <StatCard label="Hospital ICU Beds" value="17" icon={Building2} color="green" delta="City General: 4" deltaType="up" />
        <StatCard label="Oxygen Stock" value="44 units" icon={Wind} color="cyan" sublabel="3 suppliers active" />
      </div>

      {/* Map (toggle) */}
      {showMap && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 400 }} exit={{ opacity: 0, height: 0 }}>
          <LiveMap
            resources={resources}
            userLocation={location || { lat: 21.1458, lng: 79.0882 }}
            activeFilter={activeType}
            onMarkerClick={setSelectedResource}
            height="400px"
          />
        </motion.div>
      )}

      {/* Resource type filter */}
      <div>
        <p className="section-header">Emergency Resource Type</p>
        <div className="flex gap-2 flex-wrap">
          {RESOURCE_TYPES.map(({ id, label, icon: Icon, color }) => (
            <button
              key={id}
              onClick={() => setActiveType(id)}
              className={clsx(
                'flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200',
                activeType === id
                  ? 'bg-white/10 text-white border-white/20'
                  : 'bg-white/[0.03] text-gray-500 border-white/[0.07] hover:text-gray-300 hover:border-white/[0.12]'
              )}
            >
              <Icon className={clsx('w-3.5 h-3.5', activeType === id ? (color || 'text-white') : color)} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Resources grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Blood Donors */}
        {(activeType === 'all' || activeType === 'blood') && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="section-header mb-0">Blood Donors</p>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-purple-500/15 border border-purple-500/25 text-purple-400 px-2 py-0.5 rounded-full font-bold">🤖 AI Ranked</span>
                <Link to="/donors" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">View all →</Link>
              </div>
            </div>
            <div className="space-y-2">
              {donors.map((d, i) => <BloodDonorCard key={d.id} donor={d} index={i} onCall={handleCall} />)}
            </div>
          </div>
        )}

        {/* Ambulances */}
        {(activeType === 'all' || activeType === 'ambulance') && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="section-header mb-0">Nearby Ambulances</p>
              <Link to="/ambulances" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">View all →</Link>
            </div>
            <div className="space-y-2">
              {ambulances.map((a, i) => <AmbulanceCard key={a.id} ambulance={a} index={i} />)}
            </div>
          </div>
        )}

        {/* Hospitals */}
        {(activeType === 'all' || activeType === 'hospital') && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="section-header mb-0">Hospitals</p>
              <Link to="/hospitals" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">View all →</Link>
            </div>
            <div className="space-y-2">
              {hospitals.map((h, i) => <HospitalCard key={h.id} hospital={h} index={i} />)}
            </div>
          </div>
        )}

        {/* Oxygen */}
        {(activeType === 'all' || activeType === 'oxygen') && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="section-header mb-0">Oxygen Suppliers</p>
              <Link to="/oxygen" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">View all →</Link>
            </div>
            <div className="space-y-2">
              {resources.filter(r => r.type === 'oxygen').slice(0, 3).map((o, i) => <OxygenCard key={o.id} supplier={o} index={i} />)}
            </div>
          </div>
        )}

        {/* Police / Fire - shown when filtered */}
        {(activeType === 'police' || activeType === 'fire') && (
          <div className="col-span-2">
            <EmptyState
              icon={activeType === 'police' ? ShieldCheck : Flame}
              title={`${activeType === 'police' ? 'Police Stations' : 'Fire Stations'} Nearby`}
              description="Connect your backend API to show live police/fire station data from your local database."
              action={<Link to="/map" className="btn-cyan text-sm">View on Map</Link>}
            />
          </div>
        )}
      </div>
    </div>
  )
}
