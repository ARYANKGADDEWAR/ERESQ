/**
 * Haversine formula — returns distance in km between two lat/lng points
 */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371 // Earth radius km
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function toRad(deg) { return deg * (Math.PI / 180) }

/**
 * Bounding box filter — fast SQL pre-filter before precise haversine
 * Returns { minLat, maxLat, minLng, maxLng } for a given center + radius
 */
function boundingBox(lat, lng, radiusKm) {
  const latDelta = radiusKm / 111.32
  const lngDelta = radiusKm / (111.32 * Math.cos(toRad(lat)))
  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLng: lng - lngDelta,
    maxLng: lng + lngDelta,
  }
}

/**
 * Filter an array of { lat, lng, ...rest } objects to those within radiusKm
 * and attach distance_km to each.
 */
function filterByRadius(items, userLat, userLng, radiusKm = 25) {
  return items
    .map(item => ({
      ...item,
      distance_km: parseFloat(haversine(userLat, userLng, item.lat, item.lng).toFixed(2)),
    }))
    .filter(item => item.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km)
}

/**
 * Estimate ETA in minutes given distance_km and avg speed (default 40 km/h city)
 */
function estimateETA(distanceKm, speedKmh = 40) {
  return Math.ceil((distanceKm / speedKmh) * 60)
}

module.exports = { haversine, boundingBox, filterByRadius, estimateETA }
