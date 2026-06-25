-- CreateEnum
CREATE TYPE "Role" AS ENUM ('user', 'donor', 'ambulance_driver', 'hospital_admin', 'oxygen_supplier', 'volunteer', 'admin');

-- CreateEnum
CREATE TYPE "BloodGroup" AS ENUM ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-');

-- CreateEnum
CREATE TYPE "AmbulanceStatus" AS ENUM ('available', 'busy', 'offline');

-- CreateEnum
CREATE TYPE "SOSStatus" AS ENUM ('pending', 'assigned', 'in_progress', 'resolved', 'cancelled');

-- CreateEnum
CREATE TYPE "SOSType" AS ENUM ('blood', 'ambulance', 'oxygen', 'hospital', 'fire', 'police', 'volunteer', 'general');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('pending', 'verified', 'rejected');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'user',
    "blood_group" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "profile_photo" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BloodDonor" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "blood_group" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "weight_kg" DOUBLE PRECISION,
    "last_donated_at" TIMESTAMP(3),
    "donation_count" INTEGER NOT NULL DEFAULT 0,
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "medical_conditions" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BloodDonor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ambulance" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "vehicle_no" TEXT NOT NULL,
    "driver_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "status" "AmbulanceStatus" NOT NULL DEFAULT 'available',
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ambulance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Hospital" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "phone" TEXT NOT NULL,
    "icu_total" INTEGER NOT NULL DEFAULT 0,
    "icu_available" INTEGER NOT NULL DEFAULT 0,
    "beds_total" INTEGER NOT NULL DEFAULT 0,
    "beds_available" INTEGER NOT NULL DEFAULT 0,
    "oxygen_available" BOOLEAN NOT NULL DEFAULT false,
    "blood_bank" BOOLEAN NOT NULL DEFAULT false,
    "ventilators_total" INTEGER NOT NULL DEFAULT 0,
    "ventilators_free" INTEGER NOT NULL DEFAULT 0,
    "helipad" BOOLEAN NOT NULL DEFAULT false,
    "is_open_24h" BOOLEAN NOT NULL DEFAULT true,
    "specialties" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Hospital_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OxygenSupplier" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "business_name" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "phone" TEXT NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "price_per_unit" DOUBLE PRECISION NOT NULL,
    "delivery_available" BOOLEAN NOT NULL DEFAULT false,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OxygenSupplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SOSRequest" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "SOSType" NOT NULL,
    "description" TEXT,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "status" "SOSStatus" NOT NULL DEFAULT 'pending',
    "alert_family" BOOLEAN NOT NULL DEFAULT true,
    "alert_volunteers" BOOLEAN NOT NULL DEFAULT true,
    "share_location" BOOLEAN NOT NULL DEFAULT true,
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SOSRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AmbulanceTrip" (
    "id" TEXT NOT NULL,
    "ambulance_id" TEXT NOT NULL,
    "sos_id" TEXT,
    "pickup_lat" DOUBLE PRECISION NOT NULL,
    "pickup_lng" DOUBLE PRECISION NOT NULL,
    "drop_lat" DOUBLE PRECISION,
    "drop_lng" DOUBLE PRECISION,
    "eta_minutes" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'dispatched',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "AmbulanceTrip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SOSDonorRequest" (
    "id" TEXT NOT NULL,
    "sos_id" TEXT NOT NULL,
    "donor_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SOSDonorRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SOSContact" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "contact_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,

    CONSTRAINT "SOSContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'info',
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResourceReview" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "sos_id" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResourceReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LocationLog" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LocationLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminVerification" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "status" "VerificationStatus" NOT NULL DEFAULT 'pending',
    "verified_by" TEXT,
    "notes" TEXT,
    "documents" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_at" TIMESTAMP(3),

    CONSTRAINT "AdminVerification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_lat_lng_idx" ON "User"("lat", "lng");

-- CreateIndex
CREATE UNIQUE INDEX "BloodDonor_user_id_key" ON "BloodDonor"("user_id");

-- CreateIndex
CREATE INDEX "BloodDonor_blood_group_idx" ON "BloodDonor"("blood_group");

-- CreateIndex
CREATE INDEX "BloodDonor_is_available_idx" ON "BloodDonor"("is_available");

-- CreateIndex
CREATE UNIQUE INDEX "Ambulance_user_id_key" ON "Ambulance"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "Ambulance_vehicle_no_key" ON "Ambulance"("vehicle_no");

-- CreateIndex
CREATE INDEX "Ambulance_status_idx" ON "Ambulance"("status");

-- CreateIndex
CREATE INDEX "Ambulance_lat_lng_idx" ON "Ambulance"("lat", "lng");

-- CreateIndex
CREATE UNIQUE INDEX "Hospital_user_id_key" ON "Hospital"("user_id");

-- CreateIndex
CREATE INDEX "Hospital_lat_lng_idx" ON "Hospital"("lat", "lng");

-- CreateIndex
CREATE INDEX "Hospital_icu_available_idx" ON "Hospital"("icu_available");

-- CreateIndex
CREATE UNIQUE INDEX "OxygenSupplier_user_id_key" ON "OxygenSupplier"("user_id");

-- CreateIndex
CREATE INDEX "OxygenSupplier_lat_lng_idx" ON "OxygenSupplier"("lat", "lng");

-- CreateIndex
CREATE INDEX "OxygenSupplier_stock_idx" ON "OxygenSupplier"("stock");

-- CreateIndex
CREATE INDEX "SOSRequest_user_id_idx" ON "SOSRequest"("user_id");

-- CreateIndex
CREATE INDEX "SOSRequest_status_idx" ON "SOSRequest"("status");

-- CreateIndex
CREATE INDEX "SOSRequest_type_idx" ON "SOSRequest"("type");

-- CreateIndex
CREATE INDEX "SOSRequest_created_at_idx" ON "SOSRequest"("created_at");

-- CreateIndex
CREATE INDEX "AmbulanceTrip_ambulance_id_idx" ON "AmbulanceTrip"("ambulance_id");

-- CreateIndex
CREATE INDEX "AmbulanceTrip_sos_id_idx" ON "AmbulanceTrip"("sos_id");

-- CreateIndex
CREATE UNIQUE INDEX "SOSDonorRequest_sos_id_donor_id_key" ON "SOSDonorRequest"("sos_id", "donor_id");

-- CreateIndex
CREATE INDEX "SOSContact_user_id_idx" ON "SOSContact"("user_id");

-- CreateIndex
CREATE INDEX "Notification_user_id_is_read_idx" ON "Notification"("user_id", "is_read");

-- CreateIndex
CREATE UNIQUE INDEX "ResourceReview_user_id_sos_id_key" ON "ResourceReview"("user_id", "sos_id");

-- CreateIndex
CREATE INDEX "LocationLog_user_id_created_at_idx" ON "LocationLog"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "AdminVerification_user_id_key" ON "AdminVerification"("user_id");

-- CreateIndex
CREATE INDEX "AdminVerification_status_idx" ON "AdminVerification"("status");

-- AddForeignKey
ALTER TABLE "BloodDonor" ADD CONSTRAINT "BloodDonor_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ambulance" ADD CONSTRAINT "Ambulance_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Hospital" ADD CONSTRAINT "Hospital_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OxygenSupplier" ADD CONSTRAINT "OxygenSupplier_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOSRequest" ADD CONSTRAINT "SOSRequest_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AmbulanceTrip" ADD CONSTRAINT "AmbulanceTrip_ambulance_id_fkey" FOREIGN KEY ("ambulance_id") REFERENCES "Ambulance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AmbulanceTrip" ADD CONSTRAINT "AmbulanceTrip_sos_id_fkey" FOREIGN KEY ("sos_id") REFERENCES "SOSRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOSDonorRequest" ADD CONSTRAINT "SOSDonorRequest_sos_id_fkey" FOREIGN KEY ("sos_id") REFERENCES "SOSRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOSDonorRequest" ADD CONSTRAINT "SOSDonorRequest_donor_id_fkey" FOREIGN KEY ("donor_id") REFERENCES "BloodDonor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOSContact" ADD CONSTRAINT "SOSContact_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceReview" ADD CONSTRAINT "ResourceReview_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceReview" ADD CONSTRAINT "ResourceReview_sos_id_fkey" FOREIGN KEY ("sos_id") REFERENCES "SOSRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocationLog" ADD CONSTRAINT "LocationLog_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminVerification" ADD CONSTRAINT "AdminVerification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
