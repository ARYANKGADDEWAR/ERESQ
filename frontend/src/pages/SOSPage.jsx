import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, MapPin, Users, Ambulance, Phone, CheckCircle, AlertTriangle, X, ChevronRight } from 'lucide-react'
import { useGeolocation } from '@/hooks/useGeolocation'
import { useAuth } from '@/context/AuthContext'
import { sosAPI } from '@/services/api'
import { Toggle, Badge } from '@/components/ui'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'

const EMERGENCY_TYPES = [
  { id: 'blood', label: 'Blood Emergency', emoji: '🩸', desc: 'Need blood transfusion urgently', color: 'border-red-500/40 bg-red-500/10' },
  { id: 'ambulance', label: 'Need Ambulance', emoji: '🚑', desc: 'Immediate medical transport needed', color: 'border-blue-500/40 bg-blue-500/10' },
  { id: 'oxygen', label: 'Oxygen Required', emoji: '🫁', desc: 'Patient needs oxygen support', color: 'border-cyan-500/40 bg-cyan-500/10' },
  { id: 'hospital', label: 'Hospital Admission', emoji: '🏥', desc: 'Require immediate hospital bed', color: 'border-green-500/40 bg-green-500/10' },
  { id: 'fire', label: 'Fire Emergency', emoji: '🔥', desc: 'Fire / explosion incident', color: 'border-orange-500/40 bg-orange-500/10' },
  { id: 'police', label: 'Police Required', emoji: '👮', desc: 'Security / accident / crime', color: 'border-purple-500/40 bg-purple-500/10' },
]

const STEPS = [
  { label: 'Locate', icon: MapPin },
  { label: 'Select', icon: Zap },
  { label: 'Alert', icon: Phone },
  { label: 'Connect', icon: Users },
  { label: 'Resolve', icon: CheckCircle },
]

function SOSConfirmModal({ open, onClose, onConfirm, type, location, loading }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[200] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative max-w-sm w-full glass-card-elevated p-7 z-10 border border-red-500/25"
            initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-500/20 border-2 border-red-500/40 flex items-center justify-center">
                <Zap className="w-7 h-7 text-red-400" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">Confirm SOS Alert</h3>
                <p className="text-sm text-gray-400 mt-2">
                  This will immediately broadcast your location to all nearby emergency responders, ambulances, and your emergency contacts.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] text-left space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Location detected'}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Zap className="w-3.5 h-3.5 text-red-400" />
                  Emergency: {type?.replace('_', ' ').toUpperCase() || 'GENERAL'}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
                <button onClick={onConfirm} disabled={loading} className="btn-primary flex-1 animate-glow-red">
                  {loading ? 'Sending…' : '🚨 SEND SOS'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function SOSSuccessModal({ open, onClose, dispatchedData }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[200] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
          <motion.div
            className="relative max-w-sm w-full glass-card-elevated p-7 z-10 border border-green-500/25"
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          >
            <div className="text-center space-y-5">
              <motion.div
                className="w-20 h-20 mx-auto rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center"
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 300 }}
              >
                <CheckCircle className="w-9 h-9 text-green-400" />
              </motion.div>
              <div>
                <h3 className="text-2xl font-black text-white">SOS Alert Sent!</h3>
                <p className="text-sm text-gray-400 mt-2">Your emergency alert has been broadcast. Help is on the way.</p>
              </div>
              <div className="space-y-2 text-left">
                {[
                  { icon: Ambulance, text: 'MH-31-AB-2201 dispatched · ETA 6 min', color: 'text-blue-400' },
                  { icon: Users, text: '3 blood donors alerted nearby', color: 'text-red-400' },
                  { icon: Phone, text: 'Family contacts notified via SMS', color: 'text-green-400' },
                ].map(({ icon: Icon, text, color }, i) => (
                  <motion.div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }}>
                    <Icon className={clsx('w-4 h-4', color)} />
                    <span className="text-sm text-gray-300">{text}</span>
                  </motion.div>
                ))}
              </div>
              <button onClick={onClose} className="btn-cyan w-full">Track Response →</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function SOSPage() {
  const { user } = useAuth()
  const { location, loading: geoLoading } = useGeolocation()
  const [selectedType, setSelectedType] = useState(null)
  const [description, setDescription] = useState('')
  const [alertFamily, setAlertFamily] = useState(true)
  const [alertVolunteers, setAlertVolunteers] = useState(true)
  const [shareLocation, setShareLocation] = useState(true)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const holdTimer = useRef(null)
  const [holdProgress, setHoldProgress] = useState(0)
  const holdInterval = useRef(null)

  const startHold = () => {
    let progress = 0
    holdInterval.current = setInterval(() => {
      progress += 3.33
      setHoldProgress(Math.min(progress, 100))
      if (progress >= 100) {
        clearInterval(holdInterval.current)
        setHoldProgress(0)
        setConfirmOpen(true)
      }
    }, 100)
  }

  const stopHold = () => {
    clearInterval(holdInterval.current)
    setHoldProgress(0)
  }

  const sendSOS = async () => {
    if (!selectedType) { toast.error('Please select emergency type'); return }
    setSending(true)
    try {
      // In production: await sosAPI.create({ type: selectedType, lat: location?.lat, lng: location?.lng, description, alertFamily, alertVolunteers })
      await new Promise(r => setTimeout(r, 1500)) // Simulate API
      setConfirmOpen(false)
      setSuccessOpen(true)
      setCurrentStep(3)
      toast.success('SOS alert dispatched!')
    } catch {
      // Error toasted by interceptor
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary hex-bg">
      {/* Red ambient glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-red-500/6 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-10 space-y-8">
        {/* Header */}
        <motion.div className="text-center" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/25 mb-4">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="text-xs font-bold text-red-400 tracking-widest">SOS EMERGENCY SYSTEM</span>
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Emergency Alert</h1>
          <p className="text-gray-500 text-sm">Instantly broadcast your location to all nearby emergency responders</p>
        </motion.div>

        {/* Step tracker */}
        <motion.div className="flex items-center gap-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          {STEPS.map(({ label, icon: Icon }, i) => (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div className={clsx(
                  'w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300',
                  i < currentStep ? 'bg-green-500/20 border-green-500 text-green-400' :
                  i === currentStep ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' :
                  'bg-white/5 border-white/10 text-gray-600'
                )}>
                  {i < currentStep ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
                </div>
                <span className={clsx('text-[10px] mt-1 font-medium', i <= currentStep ? 'text-gray-400' : 'text-gray-600')}>{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={clsx('flex-1 h-px mx-2 mb-4 transition-colors duration-500', i < currentStep ? 'bg-green-500/40' : 'bg-white/[0.07]')} />
              )}
            </div>
          ))}
        </motion.div>

        {/* SOS Button */}
        <motion.div className="flex flex-col items-center py-6" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}>
          <div className="relative mb-6">
            {/* Pulse rings */}
            {[1, 2, 3].map(i => (
              <div key={i} className="sos-ring" style={{
                width: `${160 + i * 40}px`, height: `${160 + i * 40}px`,
                top: `${-i * 20}px`, left: `${-i * 20}px`,
                animationDelay: `${i * 0.4}s`,
                opacity: 0.6 - i * 0.15
              }} />
            ))}
            {/* Hold progress ring */}
            <svg className="absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)]" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="50%" cy="50%" r="75" fill="none" stroke="rgba(255,45,85,0.2)" strokeWidth="3" />
              <circle cx="50%" cy="50%" r="75" fill="none" stroke="#ff2d55" strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 75}`}
                strokeDashoffset={`${2 * Math.PI * 75 * (1 - holdProgress / 100)}`}
                strokeLinecap="round" className="transition-all duration-100" />
            </svg>
            <motion.button
              className="relative w-36 h-36 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex flex-col items-center justify-center z-10 select-none"
              style={{ boxShadow: '0 0 60px rgba(255,45,85,0.5), 0 0 120px rgba(255,45,85,0.2)' }}
              onMouseDown={startHold} onMouseUp={stopHold} onMouseLeave={stopHold}
              onTouchStart={startHold} onTouchEnd={stopHold}
              whileTap={{ scale: 0.96 }}
              onClick={() => setConfirmOpen(true)}
            >
              <Zap className="w-10 h-10 text-white mb-1" />
              <span className="text-lg font-black text-white tracking-[3px]">SOS</span>
              <span className="text-[10px] text-red-200 mt-0.5 tracking-wide">HOLD OR TAP</span>
            </motion.button>
          </div>

          <p className="text-xs text-gray-600 text-center max-w-xs">
            Hold the button for 3 seconds or tap to immediately send emergency alert to all nearby resources
          </p>
        </motion.div>

        {/* Emergency type selection */}
        <motion.div className="glass-card p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <p className="section-header">Emergency Type <span className="text-red-400">*</span></p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {EMERGENCY_TYPES.map(({ id, label, emoji, desc, color }) => (
              <button
                key={id}
                onClick={() => { setSelectedType(id); setCurrentStep(2) }}
                className={clsx(
                  'p-3 rounded-xl border text-left transition-all duration-200',
                  selectedType === id ? color + ' border-opacity-60' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12]'
                )}
              >
                <span className="text-xl block mb-1">{emoji}</span>
                <p className="text-xs font-bold text-white leading-tight">{label}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{desc}</p>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Alert settings */}
        <motion.div className="glass-card p-5 space-y-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <p className="section-header">Alert Configuration</p>
          <Toggle checked={shareLocation} onChange={setShareLocation} label="Share live GPS location" description="Broadcast real-time coordinates to responders" />
          <Toggle checked={alertFamily} onChange={setAlertFamily} label="Alert family contacts" description="Send SMS + WhatsApp to your saved contacts" />
          <Toggle checked={alertVolunteers} onChange={setAlertVolunteers} label="Alert nearby volunteers" description="Notify volunteers within 5 km radius" />
        </motion.div>

        {/* Description */}
        <motion.div className="glass-card p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <p className="section-header">Additional Details</p>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            placeholder="Describe the emergency situation... (optional but helps responders)"
            className="input-field resize-none"
          />
        </motion.div>

        {/* Location display */}
        <motion.div
          className={clsx('glass-card p-4 border', location ? 'border-green-500/20' : 'border-amber-500/20')}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
        >
          <div className="flex items-center gap-3">
            <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center', location ? 'bg-green-500/15' : 'bg-amber-500/15')}>
              <MapPin className={clsx('w-4 h-4', location ? 'text-green-400' : 'text-amber-400')} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">{location ? 'Location Detected' : geoLoading ? 'Detecting Location…' : 'Location Unavailable'}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {location ? `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)} · Accuracy: ±${Math.round(location.accuracy)}m` : 'Enable GPS for precise emergency dispatch'}
              </p>
            </div>
            {location && <Badge status="available">GPS Active</Badge>}
          </div>
        </motion.div>

        {/* Big send button */}
        <motion.button
          onClick={() => selectedType ? setConfirmOpen(true) : toast.error('Please select emergency type first')}
          className="w-full py-5 rounded-2xl font-black text-white text-lg tracking-wide flex items-center justify-center gap-3 transition-all duration-300 animate-glow-red"
          style={{ background: 'linear-gradient(135deg, #ff2d55, #c0001b)', boxShadow: '0 8px 32px rgba(255,45,85,0.5)' }}
          whileHover={{ scale: 1.01, boxShadow: '0 12px 40px rgba(255,45,85,0.65)' }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        >
          <Zap className="w-6 h-6" />
          SEND EMERGENCY ALERT
          <ChevronRight className="w-5 h-5" />
        </motion.button>

        <p className="text-center text-xs text-gray-600 pb-6">
          ⚠️ For genuine emergencies only. False alarms are logged and may result in account suspension.
        </p>
      </div>

      {/* Modals */}
      <SOSConfirmModal open={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={sendSOS} type={selectedType} location={location} loading={sending} />
      <SOSSuccessModal open={successOpen} onClose={() => setSuccessOpen(false)} />
    </div>
  )
}
