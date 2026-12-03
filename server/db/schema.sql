  -- Clinic Desk database schema (PostgreSQL)

  CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
floor INTEGER,
phone_ext TEXT
  );

  CREATE TABLE specialties (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
description TEXT
  );

  CREATE TABLE doctors (
    id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
department_id INTEGER NOT NULL REFERENCES departments(id),
specialty_id INTEGER REFERENCES specialties(id) ON DELETE SET NULL,
license_no TEXT UNIQUE,
years_experience INTEGER,
max_daily_patients INTEGER NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE patients (
    id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
email TEXT NOT NULL UNIQUE,
phone TEXT,
blood_type TEXT NOT NULL DEFAULT 'unknown',
    registered_on DATE NOT NULL DEFAULT CURRENT_DATE
  );

  CREATE TABLE appointments (
    id SERIAL PRIMARY KEY,
    doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    booked_on DATE NOT NULL DEFAULT CURRENT_DATE,
    scheduled_for DATE NOT NULL,
    completed_on DATE,
    fee_amount NUMERIC(8, 2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'scheduled'
  );

  CREATE INDEX idx_appointments_status ON appointments (status);
