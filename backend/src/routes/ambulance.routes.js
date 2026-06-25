// ══════════════════════════════════════════════════════
// ambulance.routes.js
// ══════════════════════════════════════════════════════
const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')
const { boundingBox, filterByRadius, estimateETA } = require('../utils/haversine')
const { emitToUser, emitToRoom } = require('../services/socket.service')

const ambulanceRouter = express.Router()
const prisma = new PrismaClient()

ambulanceRouter.get('/nearby', authenticate, async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng), radius = parseFloat(req.query.radius || 15)
    const box = boundingBox(lat, lng, radius)
    const ambulances = await prisma.ambulance.findMany({ where: { status: 'available', lat: { gte: box.minLat, lte: box.maxLat }, lng: { gte: box.minLng, lte: box.maxLng } } })
    const result = filterByRadius(ambulances, lat, lng, radius).map(a => ({ ...a, eta_minutes: estimateETA(a.distance_km) }))
    res.json({ success: true, data: result })
  } catch (err) { next(err) }
})

ambulanceRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const ambulances = await prisma.ambulance.findMany({ include: { user: { select: { name: true, phone: true } } }, orderBy: { status: 'asc' } })
    res.json({ success: true, data: ambulances })
  } catch (err) { next(err) }
})

ambulanceRouter.patch('/status', authenticate, requireRole('ambulance_driver'), async (req, res, next) => {
  try {
    const { status } = req.body
    if (!['available', 'busy', 'offline'].includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' })
    const amb = await prisma.ambulance.update({ where: { user_id: req.user.id }, data: { status } })
    emitToRoom('admin:room', 'ambulance:status', { id: amb.id, vehicle_no: amb.vehicle_no, status })
    res.json({ success: true, data: amb })
  } catch (err) { next(err) }
})

ambulanceRouter.patch('/location', authenticate, requireRole('ambulance_driver'), async (req, res, next) => {
  try {
    const { lat, lng } = req.body
    const amb = await prisma.ambulance.update({ where: { user_id: req.user.id }, data: { lat: parseFloat(lat), lng: parseFloat(lng) } })
    res.json({ success: true, data: amb })
  } catch (err) { next(err) }
})

ambulanceRouter.post('/requests/:requestId/accept', authenticate, requireRole('ambulance_driver'), async (req, res, next) => {
  try {
    const sos = await prisma.sOSRequest.update({ where: { id: req.params.requestId }, data: { status: 'assigned' } })
    const amb = await prisma.ambulance.findUnique({ where: { user_id: req.user.id } })
    await prisma.ambulanceTrip.create({ data: { ambulance_id: amb.id, sos_id: sos.id, pickup_lat: sos.lat, pickup_lng: sos.lng, eta_minutes: estimateETA(amb.distance_km || 5) } })
    emitToUser(sos.user_id, 'ambulance:coming', { vehicle_no: amb.vehicle_no, driver_name: amb.driver_name, phone: amb.phone })
    await prisma.ambulance.update({ where: { id: amb.id }, data: { status: 'busy' } })
    res.json({ success: true, message: 'Request accepted' })
  } catch (err) { next(err) }
})

ambulanceRouter.get('/trips', authenticate, requireRole('ambulance_driver'), async (req, res, next) => {
  try {
    const amb = await prisma.ambulance.findUnique({ where: { user_id: req.user.id } })
    if (!amb) return res.status(404).json({ success: false, message: 'Ambulance not registered' })
    const trips = await prisma.ambulanceTrip.findMany({ where: { ambulance_id: amb.id }, orderBy: { started_at: 'desc' }, take: 20 })
    res.json({ success: true, data: trips })
  } catch (err) { next(err) }
})

module.exports = ambulanceRouter
