// ════════════════════════════════════════════════════
// donor.routes.js
// ════════════════════════════════════════════════════
const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')
const { boundingBox, filterByRadius } = require('../utils/haversine')
const { emitToUser } = require('../services/socket.service')

const donorRouter = express.Router()
const prisma = new PrismaClient()

// GET /api/donors/nearby
donorRouter.get('/nearby', authenticate, async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat)
    const lng = parseFloat(req.query.lng)
    const radius = parseFloat(req.query.radius || 10)
    const blood_group = req.query.blood_group

    const box = boundingBox(lat, lng, radius)
    const where = {
      is_available: true,
      user: { is_active: true, lat: { gte: box.minLat, lte: box.maxLat }, lng: { gte: box.minLng, lte: box.maxLng } },
      ...(blood_group && blood_group !== 'all' && { blood_group }),
    }

    const donors = await prisma.bloodDonor.findMany({
      where,
      include: { user: { select: { name: true, phone: true, lat: true, lng: true } } },
      take: 50,
    })

    const result = filterByRadius(
      donors.map(d => ({ ...d, lat: d.user.lat, lng: d.user.lng, name: d.user.name, phone: d.user.phone })),
      lat, lng, radius
    )
    res.json({ success: true, count: result.length, data: result })
  } catch (err) { next(err) }
})

// GET /api/donors
donorRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const { blood_group, available, page = 1, limit = 20 } = req.query
    const donors = await prisma.bloodDonor.findMany({
      where: { ...(blood_group && blood_group !== 'all' && { blood_group }), ...(available !== undefined && { is_available: available === 'true' }) },
      include: { user: { select: { name: true, phone: true, lat: true, lng: true, email: true } } },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
      orderBy: { created_at: 'desc' },
    })
    res.json({ success: true, data: donors })
  } catch (err) { next(err) }
})

// POST /api/donors — register as donor
donorRouter.post('/', authenticate, async (req, res, next) => {
  try {
    const { blood_group, age, weight_kg, last_donated_at, medical_conditions } = req.body
    const existing = await prisma.bloodDonor.findUnique({ where: { user_id: req.user.id } })
    if (existing) return res.status(409).json({ success: false, message: 'Already registered as donor' })
    const donor = await prisma.bloodDonor.create({
      data: { user_id: req.user.id, blood_group, age: parseInt(age), weight_kg: parseFloat(weight_kg) || null, last_donated_at: last_donated_at ? new Date(last_donated_at) : null, medical_conditions },
    })
    await prisma.adminVerification.upsert({ where: { user_id: req.user.id }, create: { user_id: req.user.id, entity_type: 'donor' }, update: { status: 'pending' } })
    res.status(201).json({ success: true, data: donor })
  } catch (err) { next(err) }
})

// PATCH /api/donors/availability
donorRouter.patch('/availability', authenticate, requireRole('donor'), async (req, res, next) => {
  try {
    const { available } = req.body
    const donor = await prisma.bloodDonor.update({ where: { user_id: req.user.id }, data: { is_available: available } })
    res.json({ success: true, data: donor })
  } catch (err) { next(err) }
})

// POST /api/donors/:id/request
donorRouter.post('/:id/request', authenticate, async (req, res, next) => {
  try {
    const donor = await prisma.bloodDonor.findUnique({ where: { id: req.params.id }, include: { user: true } })
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found' })
    if (!donor.is_available) return res.status(400).json({ success: false, message: 'Donor is not available' })

    // Send real-time notification to donor
    emitToUser(donor.user_id, 'blood:request', { from: req.user.name, message: req.body.message, blood_group: donor.blood_group })

    // Create notification in DB
    await prisma.notification.create({ data: { user_id: donor.user_id, title: 'Blood Request', message: `${req.user.name} needs ${donor.blood_group} blood urgently`, type: 'blood' } })

    res.json({ success: true, message: 'Request sent to donor' })
  } catch (err) { next(err) }
})

module.exports = donorRouter;
