// ════════════════════════════════════════════════════════════
// RESOURCE ROUTES (nearby aggregator)
// ════════════════════════════════════════════════════════════
const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate } = require('../middleware/auth')
const { boundingBox, filterByRadius, estimateETA } = require('../utils/haversine')
const router = express.Router()
const prisma = new PrismaClient()

// GET /api/resources/nearby?lat=&lng=&radius=&type=
router.get('/nearby', authenticate, async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat)
    const lng = parseFloat(req.query.lng)
    const radius = parseFloat(req.query.radius || 15)
    const type = req.query.type || 'all'

    if (isNaN(lat) || isNaN(lng)) return res.status(400).json({ success: false, message: 'lat and lng required' })

    const box = boundingBox(lat, lng, radius)
    const results = {}

    if (type === 'all' || type === 'blood') {
      const donors = await prisma.bloodDonor.findMany({
        where: { is_available: true, verified: true, user: { lat: { gte: box.minLat, lte: box.maxLat }, lng: { gte: box.minLng, lte: box.maxLng } } },
        include: { user: { select: { name: true, phone: true, lat: true, lng: true } } },
      })
      results.blood = filterByRadius(donors.map(d => ({ ...d, lat: d.user.lat, lng: d.user.lng, name: d.user.name, phone: d.user.phone })), lat, lng, radius)
    }

    if (type === 'all' || type === 'ambulance') {
      const ambulances = await prisma.ambulance.findMany({
        where: { status: 'available', verified: true, lat: { gte: box.minLat, lte: box.maxLat }, lng: { gte: box.minLng, lte: box.maxLng } },
      })
      results.ambulance = filterByRadius(ambulances, lat, lng, radius).map(a => ({ ...a, eta_minutes: estimateETA(a.distance_km) }))
    }

    if (type === 'all' || type === 'hospital') {
      const hospitals = await prisma.hospital.findMany({
        where: { verified: true, lat: { gte: box.minLat, lte: box.maxLat }, lng: { gte: box.minLng, lte: box.maxLng } },
      })
      results.hospital = filterByRadius(hospitals, lat, lng, radius)
    }

    if (type === 'all' || type === 'oxygen') {
      const oxygen = await prisma.oxygenSupplier.findMany({
        where: { verified: true, stock: { gt: 0 }, lat: { gte: box.minLat, lte: box.maxLat }, lng: { gte: box.minLng, lte: box.maxLng } },
      })
      results.oxygen = filterByRadius(oxygen, lat, lng, radius)
    }

    res.json({ success: true, data: results })
  } catch (err) { next(err) }
})

module.exports = router;


// ════════════════════════════════════════════════════════════
// We also export individual resource route files below
// ════════════════════════════════════════════════════════════
