/**
 * ERESQ Database Seed Script
 * Run: node src/config/seed.js
 * Creates demo users, donors, ambulances, hospitals, oxygen suppliers
 */

require('dotenv').config()
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding ERESQ database...\n')

  // ── 1. Users ──────────────────────────────────────────
  const passwordHash = await bcrypt.hash('admin123', 12)
  const userHash = await bcrypt.hash('user1234', 12)
  const driverHash = await bcrypt.hash('driver12', 12)
  const hospitalHash = await bcrypt.hash('hospital1', 12)

  const users = await Promise.all([
    prisma.user.upsert({ where: { email: 'admin@eresq.in' }, update: {}, create: { name: 'System Admin', email: 'admin@eresq.in', phone: '+919000000001', password_hash: passwordHash, role: 'admin', lat: 21.1458, lng: 79.0882, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'user@eresq.in' }, update: {}, create: { name: 'Rahul Sharma', email: 'user@eresq.in', phone: '+919000000002', password_hash: userHash, role: 'user', blood_group: 'O+', lat: 21.1458, lng: 79.0882, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'driver@eresq.in' }, update: {}, create: { name: 'Ramesh Kumar', email: 'driver@eresq.in', phone: '+919000000003', password_hash: driverHash, role: 'ambulance_driver', lat: 21.1430, lng: 79.0920, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'hospital@eresq.in' }, update: {}, create: { name: 'Dr. Anita Rao', email: 'hospital@eresq.in', phone: '+919000000004', password_hash: hospitalHash, role: 'hospital_admin', lat: 21.1460, lng: 79.0930, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'arjun@eresq.in' }, update: {}, create: { name: 'Arjun Mehta', email: 'arjun@eresq.in', phone: '+919876543210', password_hash: userHash, role: 'donor', blood_group: 'O+', lat: 21.1520, lng: 79.0950, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'priya@eresq.in' }, update: {}, create: { name: 'Priya Sharma', email: 'priya@eresq.in', phone: '+919234567890', password_hash: userHash, role: 'donor', blood_group: 'O+', lat: 21.1480, lng: 79.0880, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'rohan@eresq.in' }, update: {}, create: { name: 'Rohan Gupta', email: 'rohan@eresq.in', phone: '+919345678901', password_hash: userHash, role: 'donor', blood_group: 'A+', lat: 21.1400, lng: 79.0980, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'kavita@eresq.in' }, update: {}, create: { name: 'Kavita Rao', email: 'kavita@eresq.in', phone: '+919456789012', password_hash: userHash, role: 'donor', blood_group: 'O-', lat: 21.1490, lng: 79.0860, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'suresh@eresq.in' }, update: {}, create: { name: 'Suresh Patil', email: 'suresh@eresq.in', phone: '+919567890123', password_hash: driverHash, role: 'ambulance_driver', lat: 21.1500, lng: 79.1000, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'medgas@eresq.in' }, update: {}, create: { name: 'MedGas Manager', email: 'medgas@eresq.in', phone: '+919678901234', password_hash: userHash, role: 'oxygen_supplier', lat: 21.1490, lng: 79.0860, is_verified: true } }),
    prisma.user.upsert({ where: { email: 'volunteer@eresq.in' }, update: {}, create: { name: 'Rohit Kamath', email: 'volunteer@eresq.in', phone: '+919789012345', password_hash: userHash, role: 'volunteer', lat: 21.1470, lng: 79.0900, is_verified: true } }),
  ])

  console.log(`✅ Created ${users.length} users`)

  // ── 2. Blood Donors ───────────────────────────────────
  const donors = [
    { user_id: users[4].id, blood_group: 'O+', age: 28, donation_count: 5, is_available: true, last_donated_at: new Date('2024-09-15') },
    { user_id: users[5].id, blood_group: 'O+', age: 24, donation_count: 2, is_available: true, last_donated_at: new Date('2024-07-20') },
    { user_id: users[6].id, blood_group: 'A+', age: 32, donation_count: 8, is_available: false, last_donated_at: new Date('2024-10-01') },
    { user_id: users[7].id, blood_group: 'O-', age: 29, donation_count: 7, is_available: true, last_donated_at: new Date('2024-08-25') },
  ]

  for (const d of donors) {
    await prisma.bloodDonor.upsert({ where: { user_id: d.user_id }, update: {}, create: { ...d, verified: true } })
  }
  console.log(`✅ Created ${donors.length} blood donors`)

  // ── 3. Ambulances ─────────────────────────────────────
  const ambulances = [
    { user_id: users[2].id, vehicle_no: 'MH-31-AB-2201', driver_name: 'Ramesh Kumar', phone: '+919000000003', status: 'available', lat: 21.1430, lng: 79.0920 },
    { user_id: users[8].id, vehicle_no: 'MH-31-XY-4502', driver_name: 'Suresh Patil', phone: '+919567890123', status: 'available', lat: 21.1500, lng: 79.1000 },
  ]

  for (const a of ambulances) {
    await prisma.ambulance.upsert({ where: { vehicle_no: a.vehicle_no }, update: {}, create: { ...a, verified: true } })
  }
  console.log(`✅ Created ${ambulances.length} ambulances`)

  // ── 4. Hospitals ──────────────────────────────────────
  const hospitals = [
    { user_id: users[3].id, name: 'City General Hospital', address: 'Dharampeth, Nagpur, MH 440010', lat: 21.1460, lng: 79.0930, phone: '+917122345678', icu_total: 16, icu_available: 4, beds_total: 40, beds_available: 12, oxygen_available: true, blood_bank: true, ventilators_total: 8, ventilators_free: 3, is_open_24h: true, specialties: ['Emergency', 'Trauma', 'ICU', 'Cardiology'], verified: true },
    { user_id: users[0].id, name: 'AIIMS Trauma Center', address: 'Sadar, Nagpur, MH 440001', lat: 21.1360, lng: 79.0960, phone: '+917124567890', icu_total: 24, icu_available: 12, beds_total: 80, beds_available: 34, oxygen_available: true, blood_bank: true, ventilators_total: 15, ventilators_free: 8, helipad: true, is_open_24h: true, specialties: ['Trauma', 'Surgery', 'ICU', 'Burns', 'Neuro'], verified: true },
  ]

  for (const h of hospitals) {
    const existing = await prisma.hospital.findFirst({ where: { name: h.name } })
    if (!existing) await prisma.hospital.create({ data: h })
  }
  console.log(`✅ Created ${hospitals.length} hospitals`)

  // ── 5. Oxygen Suppliers ───────────────────────────────
  const oxygenSuppliers = [
    { user_id: users[9].id, business_name: 'MedGas Suppliers', lat: 21.1490, lng: 79.0860, phone: '+919678901234', stock: 12, price_per_unit: 800, delivery_available: true, verified: true },
    { user_id: users[0].id, business_name: 'AirCare Medical', lat: 21.1570, lng: 79.0910, phone: '+919000000099', stock: 28, price_per_unit: 850, delivery_available: false, verified: true },
  ]

  for (const o of oxygenSuppliers) {
    const existing = await prisma.oxygenSupplier.findFirst({ where: { business_name: o.business_name } })
    if (!existing) await prisma.oxygenSupplier.create({ data: o })
  }
  console.log(`✅ Created ${oxygenSuppliers.length} oxygen suppliers`)

  // ── 6. SOS Contacts for demo user ────────────────────
  const existingContacts = await prisma.sOSContact.findFirst({ where: { user_id: users[1].id } })
  if (!existingContacts) {
    await prisma.sOSContact.createMany({
      data: [
        { user_id: users[1].id, contact_name: 'Meera Sharma', phone: '+919123456789', relationship: 'Mother' },
        { user_id: users[1].id, contact_name: 'Vikram Sharma', phone: '+919234567890', relationship: 'Father' },
      ],
    })
  }

  // ── 7. Sample SOS History ─────────────────────────────
  const existingSOS = await prisma.sOSRequest.findFirst({ where: { user_id: users[1].id } })
  if (!existingSOS) {
    const sosRecords = await prisma.sOSRequest.createMany({
      data: [
        { user_id: users[1].id, type: 'blood', lat: 21.1458, lng: 79.0882, status: 'resolved', description: 'Need O+ blood urgently', resolved_at: new Date(Date.now() - 3600000), created_at: new Date(Date.now() - 7200000) },
        { user_id: users[1].id, type: 'ambulance', lat: 21.1480, lng: 79.0900, status: 'resolved', resolved_at: new Date(Date.now() - 86400000), created_at: new Date(Date.now() - 90000000) },
        { user_id: users[1].id, type: 'oxygen', lat: 21.1440, lng: 79.0870, status: 'resolved', description: 'Patient needs oxygen support', resolved_at: new Date(Date.now() - 172800000), created_at: new Date(Date.now() - 176400000) },
      ],
    })
  }

  // ── 8. Sample Notifications ───────────────────────────
  const existingNotif = await prisma.notification.findFirst({ where: { user_id: users[1].id } })
  if (!existingNotif) {
    await prisma.notification.createMany({
      data: [
        { user_id: users[1].id, title: 'Welcome to ERESQ!', message: 'Your account is ready. Explore nearby emergency resources.', type: 'info' },
        { user_id: users[1].id, title: 'Blood Donor Available', message: 'Arjun Mehta (O+) accepted your blood request.', type: 'blood' },
        { user_id: users[1].id, title: 'Emergency Resolved', message: 'Your SOS request has been marked as resolved. Thank you!', type: 'info', is_read: true },
      ],
    })
  }

  // ── 9. Admin Verifications ────────────────────────────
  await prisma.adminVerification.upsert({
    where: { user_id: users[10].id },
    update: {},
    create: { user_id: users[10].id, entity_type: 'volunteer', status: 'pending', documents: ['id_proof.pdf', 'training_cert.pdf'] },
  })

  console.log('\n✅ All seed data created successfully!')
  console.log('\n📌 Demo Login Credentials:')
  console.log('   Admin    → admin@eresq.in   / admin123')
  console.log('   User     → user@eresq.in    / user1234')
  console.log('   Driver   → driver@eresq.in  / driver12')
  console.log('   Hospital → hospital@eresq.in / hospital1')
  console.log('\n🚑 ERESQ is ready!\n')
}

main()
  .catch(e => { console.error('❌ Seed failed:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
