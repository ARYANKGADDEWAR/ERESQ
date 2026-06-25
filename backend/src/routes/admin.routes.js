// ══════════════════════════════════════════════════════
// admin.routes.js
// ══════════════════════════════════════════════════════
const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')

const adminRouter = express.Router()
const prisma = new PrismaClient()

adminRouter.use(authenticate, requireRole('admin'))

adminRouter.get('/users', async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query
    const where = {
      ...(role && { role }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        is_active: true,
        is_verified: true,
        created_at: true,
      },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
      orderBy: { created_at: 'desc' },
    })

    const total = await prisma.user.count({ where })
    res.json({ success: true, data: users, meta: { total, page: parseInt(page), limit: parseInt(limit) } })
  } catch (err) {
    next(err)
  }
})

adminRouter.get('/verifications/pending', async (_req, res, next) => {
  try {
    const pending = await prisma.adminVerification.findMany({
      where: { status: 'pending' },
      include: { user: { select: { name: true, email: true, role: true, phone: true } } },
      orderBy: { submitted_at: 'asc' },
    })
    res.json({ success: true, data: pending })
  } catch (err) {
    next(err)
  }
})

adminRouter.patch('/verify/:type/:id', async (req, res, next) => {
  try {
    const verification = await prisma.adminVerification.update({
      where: { user_id: req.params.id },
      data: { status: 'verified', verified_by: req.user.id, reviewed_at: new Date() },
    })

    await prisma.user.update({ where: { id: req.params.id }, data: { is_verified: true } })

    const typeMap = {
      donor: 'bloodDonor',
      ambulance_driver: 'ambulance',
      hospital_admin: 'hospital',
      oxygen_supplier: 'oxygenSupplier',
    }

    const model = typeMap[req.params.type]
    if (model && prisma[model]) {
      await prisma[model].update({ where: { user_id: req.params.id }, data: { verified: true } })
    }

    await prisma.notification.create({
      data: {
        user_id: req.params.id,
        title: 'Account Verified ✓',
        message: 'Your resource registration has been verified. You are now live on the platform!',
        type: 'info',
      },
    })

    res.json({ success: true, data: verification })
  } catch (err) {
    next(err)
  }
})

adminRouter.patch('/reject/:type/:id', async (req, res, next) => {
  try {
    const { reason } = req.body
    await prisma.adminVerification.update({
      where: { user_id: req.params.id },
      data: { status: 'rejected', notes: reason, reviewed_at: new Date() },
    })
    await prisma.notification.create({
      data: {
        user_id: req.params.id,
        title: 'Verification Rejected',
        message: reason || 'Your registration could not be verified. Please contact support.',
        type: 'info',
      },
    })
    res.json({ success: true })
  } catch (err) {
    next(err)
  }
})

adminRouter.get('/analytics', async (_req, res, next) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [totalUsers, sosToday, sosResolved, avgRating] = await Promise.all([
      prisma.user.count(),
      prisma.sOSRequest.count({ where: { created_at: { gte: today } } }),
      prisma.sOSRequest.count({ where: { status: 'resolved' } }),
      prisma.resourceReview.aggregate({ _avg: { rating: true } }),
    ])

    const totalSOS = await prisma.sOSRequest.count()
    const resolutionRate = totalSOS > 0 ? ((sosResolved / totalSOS) * 100).toFixed(1) : 0

    const [donors, ambulances, hospitals, oxygen] = await Promise.all([
      prisma.bloodDonor.count(),
      prisma.ambulance.count({ where: { status: 'available' } }),
      prisma.hospital.count({ where: { verified: true } }),
      prisma.oxygenSupplier.count({ where: { stock: { gt: 0 } } }),
    ])

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          sosToday,
          resolutionRate: parseFloat(resolutionRate),
          avgRating: avgRating._avg.rating?.toFixed(1) || 0,
        },
        resources: { donors, ambulances, hospitals, oxygen },
        weekly: [],
      },
    })
  } catch (err) {
    next(err)
  }
})

adminRouter.get('/sos', async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query
    const requests = await prisma.sOSRequest.findMany({
      where: { ...(status && { status }), ...(type && { type }) },
      include: { user: { select: { name: true, phone: true } } },
      orderBy: { created_at: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
    })
    res.json({ success: true, data: requests })
  } catch (err) {
    next(err)
  }
})

module.exports = adminRouter
