import { useEffect, useRef, useState } from 'react'
import { MapPin, Layers, ZoomIn, ZoomOut, Crosshair } from 'lucide-react'
import { clsx } from 'clsx'

// Marker configs
const MARKER_CONFIG = {
  user: { color: '#0a84ff', label: 'You', emoji: '📍' },
  blood: { color: '#ff2d55', label: 'Blood Donor', emoji: '🩸' },
  ambulance: { color: '#0a84ff', label: 'Ambulance', emoji: '🚑' },
  hospital: { color: '#30d158', label: 'Hospital', emoji: '🏥' },
  oxygen: { color: '#00d4ff', label: 'Oxygen', emoji: '🫁' },
  police: { color: '#bf5af2', label: 'Police', emoji: '👮' },
  fire: { color: '#ff9f0a', label: 'Fire Station', emoji: '🔥' },
  volunteer: { color: '#64d2ff', label: 'Volunteer', emoji: '🤝' },
}

function createMarkerIcon(type, available = true) {
  const cfg = MARKER_CONFIG[type] || MARKER_CONFIG.user
  const opacity = available ? 1 : 0.4
  const html = `
    <div style="position:relative;display:flex;align-items:center;justify-content:center">
      <div style="
        width:36px;height:36px;border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        background:${cfg.color};
        border:2px solid rgba(255,255,255,0.3);
        box-shadow:0 0 12px ${cfg.color}66;
        opacity:${opacity};
        display:flex;align-items:center;justify-content:center;
      ">
        <span style="transform:rotate(45deg);font-size:16px;line-height:1">${cfg.emoji}</span>
      </div>
      ${available ? `<div style="
        position:absolute;top:-2px;left:-2px;
        width:40px;height:40px;border-radius:50%;
        border:2px solid ${cfg.color}44;
        animation:mapPingAnim 2s ease-out infinite;
      "></div>` : ''}
    </div>
  `
  return html
}

export default function LiveMap({
  center = [21.1458, 79.0882], // Nagpur default
  zoom = 14,
  resources = [],
  userLocation = null,
  activeFilter = 'all',
  onMarkerClick,
  height = '100%',
  className,
}) {
  const mapRef = useRef(null)
  const leafletMap = useRef(null)
  const markersRef = useRef({})
  const userMarkerRef = useRef(null)
  const [mapReady, setMapReady] = useState(false)
  const [activeLayer, setActiveLayer] = useState('dark')

  const TILE_LAYERS = {
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  }

  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return

    const initMap = async () => {
      const L = await import('leaflet')

      // Inject ping keyframe
      if (!document.getElementById('map-ping-style')) {
        const style = document.createElement('style')
        style.id = 'map-ping-style'
        style.textContent = `
          @keyframes mapPingAnim {
            0% { transform: scale(1); opacity: 0.8; }
            100% { transform: scale(2.5); opacity: 0; }
          }
        `
        document.head.appendChild(style)
      }

      const map = L.map(mapRef.current, {
        center,
        zoom,
        zoomControl: false,
        attributionControl: false,
      })

      L.tileLayer(TILE_LAYERS.dark, { maxZoom: 19 }).addTo(map)

      leafletMap.current = map
      setMapReady(true)
    }

    initMap()

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove()
        leafletMap.current = null
      }
    }
  }, [])

  // Update user location marker
  useEffect(() => {
    if (!mapReady || !leafletMap.current || !userLocation) return
    const L = window.L || require('leaflet')

    const importL = async () => {
      const L = await import('leaflet')
      const icon = L.divIcon({
        html: `<div style="
          width:18px;height:18px;border-radius:50%;
          background:#0a84ff;
          border:3px solid white;
          box-shadow:0 0 0 6px rgba(10,132,255,0.25),0 0 20px rgba(10,132,255,0.5);
        "></div>`,
        className: '',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      })

      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng])
      } else {
        userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon })
          .addTo(leafletMap.current)
          .bindPopup('<b>Your Location</b>')
        leafletMap.current.setView([userLocation.lat, userLocation.lng], zoom)
      }
    }
    importL()
  }, [mapReady, userLocation])

  // Update resource markers
  useEffect(() => {
    if (!mapReady || !leafletMap.current) return

    const updateMarkers = async () => {
      const L = await import('leaflet')

      // Remove old
      Object.values(markersRef.current).forEach(m => m.remove())
      markersRef.current = {}

      const filtered = activeFilter === 'all' ? resources : resources.filter(r => r.type === activeFilter)

      filtered.forEach((resource, i) => {
        if (!resource.lat || !resource.lng) return

        const icon = L.divIcon({
          html: createMarkerIcon(resource.type, resource.available !== false),
          className: '',
          iconSize: [40, 46],
          iconAnchor: [20, 46],
          popupAnchor: [0, -46],
        })

        const marker = L.marker([resource.lat, resource.lng], { icon })
          .addTo(leafletMap.current)
          .bindPopup(`
            <div style="font-family:Inter,sans-serif;min-width:160px">
              <b style="font-size:13px">${resource.name}</b>
              <p style="font-size:11px;color:#888;margin:4px 0">${resource.type?.toUpperCase()}</p>
              ${resource.distance_km ? `<p style="font-size:11px;color:#00d4ff">📍 ${resource.distance_km.toFixed(1)} km away</p>` : ''}
              ${resource.eta_minutes ? `<p style="font-size:11px;color:#30d158">⏱ ETA ${resource.eta_minutes} min</p>` : ''}
              ${resource.phone ? `<p style="font-size:11px">📞 ${resource.phone}</p>` : ''}
            </div>
          `)
          .on('click', () => onMarkerClick?.(resource))

        markersRef.current[resource.id || i] = marker
      })
    }

    updateMarkers()
  }, [mapReady, resources, activeFilter])

  const zoomIn = () => leafletMap.current?.zoomIn()
  const zoomOut = () => leafletMap.current?.zoomOut()
  const flyToUser = () => {
    if (userLocation && leafletMap.current) {
      leafletMap.current.flyTo([userLocation.lat, userLocation.lng], 15, { duration: 1 })
    }
  }

  return (
    <div className={clsx('relative overflow-hidden rounded-xl border border-white/[0.07]', className)} style={{ height }}>
      <div ref={mapRef} className="w-full h-full" />

      {/* Map controls */}
      <div className="absolute top-3 right-3 flex flex-col gap-2 z-[400]">
        <button onClick={zoomIn} className="w-9 h-9 rounded-xl bg-bg-secondary/90 backdrop-blur-md border border-white/10 flex items-center justify-center text-gray-300 hover:text-white hover:border-white/20 transition-all">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button onClick={zoomOut} className="w-9 h-9 rounded-xl bg-bg-secondary/90 backdrop-blur-md border border-white/10 flex items-center justify-center text-gray-300 hover:text-white hover:border-white/20 transition-all">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button onClick={flyToUser} className="w-9 h-9 rounded-xl bg-bg-secondary/90 backdrop-blur-md border border-white/10 flex items-center justify-center text-cyan-400 hover:text-cyan-300 hover:border-cyan-500/30 transition-all" title="My Location">
          <Crosshair className="w-4 h-4" />
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-[400] bg-bg-secondary/90 backdrop-blur-md border border-white/10 rounded-xl p-3 space-y-1.5">
        {Object.entries(MARKER_CONFIG).filter(([k]) => k !== 'user').map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: cfg.color, boxShadow: `0 0 4px ${cfg.color}88` }} />
            <span className="text-[10px] text-gray-400">{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* Location label */}
      {userLocation && (
        <div className="absolute top-3 left-3 z-[400] bg-bg-secondary/90 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 flex items-center gap-2">
          <span className="live-dot" />
          <span className="text-[11px] text-gray-300 font-medium">Live GPS Active</span>
        </div>
      )}
    </div>
  )
}
