// ══════════════════════════════════════════════════════
// sos.routes.js
// ══════════════════════════════════════════════════════
const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate } = require('../middleware/auth')

const sosRouter = express.Router()
const prisma = new PrismaClient()

sosRouter.post('/', authenticate, async (req, res, next) => {
  try {
    const { type, lat, lng, description, alert_family, alert_volunteers, share_location } = req.body
    if (!lat || !lng || !type) {
      return res.status(400).json({ success: false, message: 'type, lat, lng required' })
    }

    const sos = await prisma.sOSRequest.create({
      data: {
        user_id: req.user.id,
        type,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        description,
        alert_family: alert_family !== false,
        alert_volunteers: alert_volunteers !== false,
        share_location: share_location !== false,
      },
    })

    req.io?.to('admin:room').emit('sos:new', { ...sos, user_name: req.user.name })
    req.io?.to('ambulance:room').emit('sos:new', { ...sos, user_name: req.user.name })

    const admins = await prisma.user.findMany({ where: { role: 'admin' }, select: { id: true } })
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((a) => ({
          user_id: a.id,
          title: '🚨 New SOS Alert',
          message: `${req.user.name} needs ${type} emergency help at (${parseFloat(lat).toFixed(3)}, ${parseFloat(lng).toFixed(3)})`,
          type: 'sos',
        })),
      })
    }

    if (process.env.TWILIO_SID && alert_family) {
      const contacts = await prisma.sOSContact.findMany({ where: { user_id: req.user.id } })
      console.log(`[SOS] Would SMS ${contacts.length} contacts for user ${req.user.id}`)
    }

    res.status(201).json({ success: true, data: sos, message: 'SOS alert dispatched' })
  } catch (err) {
    next(err)
  }
})

sosRouter.get('/history', authenticate, async (req, res, next) => {
  try {
    const sos = await prisma.sOSRequest.findMany({
      where: { user_id: req.user.id },
      orderBy: { created_at: 'desc' },
      take: 50,
      include: { reviews: true },
    })
    res.json({ success: true, data: sos })
  } catch (err) {
    next(err)
  }
})

sosRouter.get('/active', authenticate, async (req, res, next) => {
  try {
    const sos = await prisma.sOSRequest.findMany({
      where: { user_id: req.user.id, status: { in: ['pending', 'assigned', 'in_progress'] } },
      orderBy: { created_at: 'desc' },
    })
    res.json({ success: true, data: sos })
  } catch (err) {
    next(err)
  }
})

sosRouter.patch('/:id/status', authenticate, async (req, res, next) => {
  try {
    const { status } = req.body
    const sos = await prisma.sOSRequest.update({
      where: { id: req.params.id },
      data: { status, ...(status === 'resolved' && { resolved_at: new Date() }) },
    })
    req.io?.emit('sos:resolved', { id: sos.id })
    res.json({ success: true, data: sos })
  } catch (err) {
    next(err)
  }
})

sosRouter.post('/:id/review', authenticate, async (req, res, next) => {
  try {
    const { rating, comment } = req.body
    const review = await prisma.resourceReview.upsert({
      where: { user_id_sos_id: { user_id: req.user.id, sos_id: req.params.id } },
      create: { user_id: req.user.id, sos_id: req.params.id, rating: parseInt(rating), comment },
      update: { rating: parseInt(rating), comment },
    })
    res.json({ success: true, data: review })
  } catch (err) {
    next(err)
  }
})

module.exports = sosRouter
