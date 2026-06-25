// ══════════════════════════════════════════════════════
// notification.routes.js
// ══════════════════════════════════════════════════════
const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')

const notifRouter = express.Router()
const adminRouter = express.Router()
const prisma = new PrismaClient()

notifRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const notifs = await prisma.notification.findMany({
      where: { user_id: req.user.id },
      orderBy: { created_at: 'desc' },
      take: 50,
    })
    res.json({ success: true, data: notifs })
  } catch (err) { next(err) }
})

notifRouter.patch('/:id/read', authenticate, async (req, res, next) => {
  try {
    await prisma.notification.update({ where: { id: req.params.id }, data: { is_read: true } })
    res.json({ success: true })
  } catch (err) { next(err) }
})

notifRouter.patch('/read-all', authenticate, async (req, res, next) => {
  try {
    await prisma.notification.updateMany({ where: { user_id: req.user.id, is_read: false }, data: { is_read: true } })
    res.json({ success: true })
  } catch (err) { next(err) }
})


module.exports = notifRouter
