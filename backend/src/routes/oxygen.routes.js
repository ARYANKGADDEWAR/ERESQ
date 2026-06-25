// ══════════════════════════════════════════════════════
// oxygen.routes.js
// ══════════════════════════════════════════════════════
const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')
const { boundingBox, filterByRadius } = require('../utils/haversine')
const { emitToUser } = require('../services/socket.service')

const oxygenRouter = express.Router()
const prisma = new PrismaClient()

oxygenRouter.get('/nearby', authenticate, async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng), radius = parseFloat(req.query.radius || 15)
    const box = boundingBox(lat, lng, radius)
    const suppliers = await prisma.oxygenSupplier.findMany({ where: { stock: { gt: 0 }, verified: true, lat: { gte: box.minLat, lte: box.maxLat }, lng: { gte: box.minLng, lte: box.maxLng } } })
    res.json({ success: true, data: filterByRadius(suppliers, lat, lng, radius) })
  } catch (err) { next(err) }
})

oxygenRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const suppliers = await prisma.oxygenSupplier.findMany({ orderBy: { stock: 'desc' } })
    res.json({ success: true, data: suppliers })
  } catch (err) { next(err) }
})

oxygenRouter.post('/', authenticate, async (req, res, next) => {
  try {
    const { business_name, stock, price_per_unit, delivery_available, lat, lng, phone } = req.body
    const supplier = await prisma.oxygenSupplier.create({
      data: { user_id: req.user.id, business_name, stock: parseInt(stock), price_per_unit: parseFloat(price_per_unit), delivery_available: !!delivery_available, lat: parseFloat(lat || 0), lng: parseFloat(lng || 0), phone },
    })
    await prisma.adminVerification.upsert({ where: { user_id: req.user.id }, create: { user_id: req.user.id, entity_type: 'oxygen_supplier' }, update: { status: 'pending' } })
    res.status(201).json({ success: true, data: supplier })
  } catch (err) { next(err) }
})

oxygenRouter.patch('/stock', authenticate, requireRole('oxygen_supplier'), async (req, res, next) => {
  try {
    const { stock, price_per_unit, delivery_available } = req.body
    const supplier = await prisma.oxygenSupplier.update({
      where: { user_id: req.user.id },
      data: { ...(stock !== undefined && { stock: parseInt(stock) }), ...(price_per_unit && { price_per_unit: parseFloat(price_per_unit) }), ...(delivery_available !== undefined && { delivery_available }) },
    })
    if (supplier.stock <= 2) {
      // Alert admin about low stock
      const admins = await prisma.user.findMany({ where: { role: 'admin' } })
      for (const admin of admins) {
        await prisma.notification.create({ data: { user_id: admin.id, title: 'Low Oxygen Stock Alert', message: `${supplier.business_name} has only ${supplier.stock} cylinder(s) remaining`, type: 'oxygen' } })
      }
    }
    res.json({ success: true, data: supplier })
  } catch (err) { next(err) }
})

oxygenRouter.post('/:id/request', authenticate, async (req, res, next) => {
  try {
    const supplier = await prisma.oxygenSupplier.findUnique({ where: { id: req.params.id } })
    if (!supplier || supplier.stock === 0) return res.status(400).json({ success: false, message: 'Out of stock' })
    emitToUser(supplier.user_id, 'oxygen:request', { from: req.user.name, quantity: req.body.quantity || 1 })
    await prisma.notification.create({ data: { user_id: supplier.user_id, title: 'Oxygen Cylinder Request', message: `${req.user.name} needs ${req.body.quantity || 1} cylinder(s) urgently`, type: 'oxygen' } })
    res.json({ success: true, message: 'Request sent to supplier' })
  } catch (err) { next(err) }
})

module.exports = oxygenRouter

