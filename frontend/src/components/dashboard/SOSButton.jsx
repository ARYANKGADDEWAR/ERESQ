import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, MapPin, X, CheckCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useGeolocation } from '@/hooks/useGeolocation'
import { sosAPI } from '@/services/api'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'

const EMERGENCY_TYPES = [
  { id: 'blood', label: 'Blood', emoji: '🩸', color: 'border-red-500/40 bg-red-500/10 text-red-300' },
  { id: 'ambulance', label: 'Ambulance', emoji: '🚑', color: 'border-blue-500/40 bg-blue-500/10 text-blue-300' },
  { id: 'oxygen', label: 'Oxygen', emoji: '🫁', color: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300' },
  { id: 'hospital', label: 'Hospital', emoji: '🏥', color: 'border-green-500/40 bg-green-500/10 text-green-300' },
  { id: 'fire', label: 'Fire', emoji: '🔥', color: 'border-orange-500/40 bg-orange-500/10 text-orange-300' },
  { id: 'police', label: 'Police', emoji: '👮', color: 'border-purple-500/40 bg-purple-500/10 text-purple-300' },
]

export default function SOSButton({ floating = false }) {
  const navigate = useNavigate()

  if (floating) {
    return (
      <motion.button
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-[0_0_30px_rgba(255,45,85,0.6)] animate-glow-red"
        onClick={() => navigate('/sos')}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label="SOS Emergency"
      >
        <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-25" />
        <Zap className="w-6 h-6 text-white relative z-10" />
      </motion.button>
    )
  }

  return null
}
