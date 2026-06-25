const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const { PrismaClient } = require('@prisma/client')
const { authenticate } = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

const safeUser = (user) => ({
  id: user.id, name: user.name, email: user.email, phone: user.phone,
  role: user.role, blood_group: user.blood_group, lat: user.lat, lng: user.lng,
  is_verified: user.is_verified, created_at: user.created_at,
})

// ─── POST /api/auth/register ─────────────────────────────
router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').isMobilePhone().withMessage('Valid phone required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['user', 'donor', 'ambulance_driver', 'hospital_admin', 'oxygen_supplier', 'volunteer'])
    .withMessage('Invalid role'),
], async (req, res, next) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() })

    const { name, email, phone, password, role, blood_group } = req.body

    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { phone }] } })
    if (existing) return res.status(409).json({ success: false, message: 'Email or phone already registered' })

    const password_hash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: { name, email, phone, password_hash, role, blood_group: blood_group || null },
    })

    // Create role-specific profile placeholder
    if (role === 'donor' && blood_group) {
      await prisma.bloodDonor.create({ data: { user_id: user.id, blood_group, age: 0 } })
    }

    // Queue admin verification for non-user roles
    if (!['user'].includes(role)) {
      await prisma.adminVerification.create({ data: { user_id: user.id, entity_type: role } })
    }

    const token = signToken(user)
    res.status(201).json({ success: true, token, user: safeUser(user) })
  } catch (err) { next(err) }
})

// ─── POST /api/auth/login ─────────────────────────────────
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], async (req, res, next) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Email and password required' })

    const { email, password } = req.body

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' })
    if (!user.is_active) return res.status(403).json({ success: false, message: 'Account deactivated' })

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials' })

    const token = signToken(user)
    res.json({ success: true, token, user: safeUser(user) })
  } catch (err) { next(err) }
})

// ─── GET /api/auth/me ─────────────────────────────────────
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        blood_donor: true,
        ambulance: true,
        hospital: true,
        oxygen_supplier: true,
        sos_contacts: true,
      },
    })
    res.json({ success: true, user: { ...safeUser(user), profile: { blood_donor: user.blood_donor, ambulance: user.ambulance, hospital: user.hospital, oxygen_supplier: user.oxygen_supplier }, sos_contacts: user.sos_contacts } })
  } catch (err) { next(err) }
})

// ─── PATCH /api/auth/profile ──────────────────────────────
router.patch('/profile', authenticate, async (req, res, next) => {
  try {
    const { name, phone, address, blood_group, lat, lng } = req.body
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { ...(name && { name }), ...(phone && { phone }), ...(blood_group && { blood_group }), ...(lat && { lat: parseFloat(lat) }), ...(lng && { lng: parseFloat(lng) }) },
    })
    res.json({ success: true, user: safeUser(user) })
  } catch (err) { next(err) }
})

// ─── POST /api/auth/change-password ──────────────────────
router.post('/change-password', authenticate, [
  body('current_password').notEmpty(),
  body('new_password').isLength({ min: 8 }),
], async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body
    const user = await prisma.user.findUnique({ where: { id: req.user.id } })
    const valid = await bcrypt.compare(current_password, user.password_hash)
    if (!valid) return res.status(400).json({ success: false, message: 'Current password is incorrect' })
    const password_hash = await bcrypt.hash(new_password, 12)
    await prisma.user.update({ where: { id: req.user.id }, data: { password_hash } })
    res.json({ success: true, message: 'Password changed successfully' })
  } catch (err) { next(err) }
})

module.exports = router;
