const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')
const { boundingBox, filterByRadius } = require('../utils/haversine')
const { emitToRoom } = require('../services/socket.service')

const prisma = new PrismaClient()
// ══════════════════════════════════════════════════════
// hospital.routes.js (exported as module below)
// ══════════════════════════════════════════════════════
const hospitalRouter = express.Router()

hospitalRouter.get('/nearby', authenticate, async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng), radius = parseFloat(req.query.radius || 20)
    const box = boundingBox(lat, lng, radius)
    const hospitals = await prisma.hospital.findMany({ where: { is_open_24h: true, lat: { gte: box.minLat, lte: box.maxLat }, lng: { gte: box.minLng, lte: box.maxLng } } })
    res.json({ success: true, data: filterByRadius(hospitals, lat, lng, radius) })
  } catch (err) { next(err) }
})

hospitalRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const hospitals = await prisma.hospital.findMany({ orderBy: { name: 'asc' } })
    res.json({ success: true, data: hospitals })
  } catch (err) { next(err) }
})

hospitalRouter.patch('/availability', authenticate, requireRole('hospital_admin'), async (req, res, next) => {
  try {
    const { icu_available, beds_available, oxygen_available, blood_bank, ventilators_free } = req.body
    const hospital = await prisma.hospital.update({
      where: { user_id: req.user.id },
      data: { ...(icu_available !== undefined && { icu_available: parseInt(icu_available) }), ...(beds_available !== undefined && { beds_available: parseInt(beds_available) }), ...(oxygen_available !== undefined && { oxygen_available }), ...(blood_bank !== undefined && { blood_bank }), ...(ventilators_free !== undefined && { ventilators_free: parseInt(ventilators_free) }) },
    })
    emitToRoom('admin:room', 'hospital:update', { id: hospital.id, name: hospital.name, icu_available: hospital.icu_available })
    res.json({ success: true, data: hospital })
  } catch (err) { next(err) }
})
module.exports = hospitalRouter
