CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, role TEXT NOT NULL CHECK (role IN ('PATIENT','DOCTOR','ADMIN')), password_hash TEXT NOT NULL);
CREATE TABLE profile_versions (seq INTEGER PRIMARY KEY, patient_id TEXT NOT NULL REFERENCES users(id), name TEXT NOT NULL, date_of_birth TEXT NOT NULL, medical_history TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE doctors (id TEXT PRIMARY KEY REFERENCES users(id), name TEXT NOT NULL, specialty TEXT NOT NULL, fee_minor INTEGER NOT NULL CHECK (fee_minor >= 0), start_hour INTEGER NOT NULL, end_hour INTEGER NOT NULL);
CREATE TABLE appointments (id TEXT PRIMARY KEY, patient_id TEXT NOT NULL REFERENCES users(id), doctor_id TEXT NOT NULL REFERENCES doctors(id), fee_minor INTEGER NOT NULL);
CREATE TABLE appointment_events (appointment_id TEXT NOT NULL REFERENCES appointments(id), version INTEGER NOT NULL, status TEXT NOT NULL CHECK (status IN ('BOOKED','CANCELLED','COMPLETED')), slot_start TEXT NOT NULL, actor_id TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (appointment_id, version));
-- Current reservations only; the primary key makes double booking impossible.
CREATE TABLE slot_reservations (doctor_id TEXT NOT NULL REFERENCES doctors(id), slot_start TEXT NOT NULL, appointment_id TEXT NOT NULL UNIQUE REFERENCES appointments(id), PRIMARY KEY (doctor_id, slot_start));
CREATE TABLE consultation_notes (id TEXT PRIMARY KEY, appointment_id TEXT NOT NULL REFERENCES appointments(id), body TEXT NOT NULL, created_at TEXT NOT NULL);

CREATE TRIGGER profile_no_update BEFORE UPDATE ON profile_versions BEGIN SELECT RAISE(ABORT, 'append-only'); END;
CREATE TRIGGER profile_no_delete BEFORE DELETE ON profile_versions BEGIN SELECT RAISE(ABORT, 'append-only'); END;
CREATE TRIGGER event_no_update BEFORE UPDATE ON appointment_events BEGIN SELECT RAISE(ABORT, 'append-only'); END;
CREATE TRIGGER event_no_delete BEFORE DELETE ON appointment_events BEGIN SELECT RAISE(ABORT, 'append-only'); END;
CREATE TRIGGER note_no_update BEFORE UPDATE ON consultation_notes BEGIN SELECT RAISE(ABORT, 'append-only'); END;
CREATE TRIGGER note_no_delete BEFORE DELETE ON consultation_notes BEGIN SELECT RAISE(ABORT, 'append-only'); END;
