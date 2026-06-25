import { useState, useEffect, useCallback, useRef } from 'react'
import { useSocket } from '@/context/SocketContext'
import toast from 'react-hot-toast'

export function useGeolocation({ watch = false, emitToSocket = false } = {}) {
  const [location, setLocation] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const { emitLocation } = useSocket()
  const watchId = useRef(null)
  const emitInterval = useRef(null)

  const options = {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 5000,
  }

  const onSuccess = useCallback((pos) => {
    const coords = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      timestamp: pos.timestamp,
    }
    setLocation(coords)
    setLoading(false)
    setError(null)
  }, [])

  const onError = useCallback((err) => {
    setError(err.message)
    setLoading(false)
    toast.error('Location access denied. Enable GPS for best results.')
  }, [])

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported')
      setLoading(false)
      return
    }
    setLoading(true)
    navigator.geolocation.getCurrentPosition(onSuccess, onError, options)
  }, [onSuccess, onError])

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported')
      setLoading(false)
      return
    }

    if (watch) {
      watchId.current = navigator.geolocation.watchPosition(onSuccess, onError, options)
    } else {
      navigator.geolocation.getCurrentPosition(onSuccess, onError, options)
    }

    return () => {
      if (watchId.current) navigator.geolocation.clearWatch(watchId.current)
      if (emitInterval.current) clearInterval(emitInterval.current)
    }
  }, [watch])

  // Emit to socket every 5s if enabled
  useEffect(() => {
    if (!emitToSocket || !location) return
    emitLocation(location.lat, location.lng)
    emitInterval.current = setInterval(() => {
      if (location) emitLocation(location.lat, location.lng)
    }, 5000)
    return () => clearInterval(emitInterval.current)
  }, [location, emitToSocket, emitLocation])

  return { location, error, loading, refresh: getLocation }
}
