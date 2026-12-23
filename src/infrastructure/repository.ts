import type { DatabaseSync } from 'node:sqlite';
import type { Actor, Appointment, Doctor, Note, Profile, Repository, User } from '../application/ports.ts';
import { DomainError } from '../domain/errors.ts';

export function sqliteRepository(db: DatabaseSync): Repository {
  const run = (sql: string, ...args: (string | number)[]) => db.prepare(sql).run(...args);
  const one = <T>(sql: string, ...args: (string | number)[]) => db.prepare(sql).get(...args) as T | undefined;
  const all = <T>(sql: string, ...args: (string | number)[]) => db.prepare(sql).all(...args) as T[];

  const doctorColumns = 'id, name, specialty, fee_minor AS feeMinor, start_hour AS startHour, end_hour AS endHour';
  const appointmentQuery = `SELECT a.id, a.patient_id AS patientId, a.doctor_id AS doctorId, a.fee_minor AS feeMinor,
      e.status, e.slot_start AS slotStart, e.version
    FROM appointments a JOIN appointment_events e ON e.appointment_id = a.id
    AND e.version = (SELECT MAX(version) FROM appointment_events WHERE appointment_id = a.id)`;

  return {
    transaction<T>(work: () => T): T {
      db.exec('BEGIN IMMEDIATE');
      try {
        const result = work();
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    addUser: (u: User) => void run('INSERT INTO users VALUES (?, ?, ?, ?)', u.id, u.email, u.role, u.passwordHash),
    findUserByEmail: (email) => one<User>('SELECT id, email, role, password_hash AS passwordHash FROM users WHERE email = ?', email),
    addProfileVersion: (patientId, p, at) => void run(
      'INSERT INTO profile_versions (patient_id, name, date_of_birth, medical_history, created_at) VALUES (?, ?, ?, ?, ?)',
      patientId, p.name, p.dateOfBirth, p.medicalHistory, at),
    currentProfile: (patientId) => one<Profile>(
      'SELECT name, date_of_birth AS dateOfBirth, medical_history AS medicalHistory FROM profile_versions WHERE patient_id = ? ORDER BY seq DESC LIMIT 1', patientId),
    addDoctor: (d) => void run('INSERT INTO doctors VALUES (?, ?, ?, ?, ?, ?)', d.id, d.name, d.specialty, d.feeMinor, d.startHour, d.endHour),
    findDoctor: (id) => one<Doctor>(`SELECT ${doctorColumns} FROM doctors WHERE id = ?`, id),
    listDoctors: ({ specialty = '', name = '' }) => all<Doctor>(
      `SELECT ${doctorColumns} FROM doctors WHERE (? = '' OR lower(specialty) = lower(?)) AND instr(lower(name), lower(?)) >= (? <> '') ORDER BY name`,
      specialty, specialty, name, name),
    takenSlots: (doctorId) => all<{ slot_start: string }>('SELECT slot_start FROM slot_reservations WHERE doctor_id = ?', doctorId).map((r) => r.slot_start),
    reserveSlot(doctorId, slotStart, appointmentId) {
      try {
        run('INSERT INTO slot_reservations VALUES (?, ?, ?)', doctorId, slotStart, appointmentId);
      } catch (error) {
        if (String(error).includes('UNIQUE')) throw new DomainError('CONFLICT', 'That slot has just been taken');
        throw error;
      }
    },
    releaseSlot: (appointmentId) => void run('DELETE FROM slot_reservations WHERE appointment_id = ?', appointmentId),
    addAppointment: (a) => void run('INSERT INTO appointments VALUES (?, ?, ?, ?)', a.id, a.patientId, a.doctorId, a.feeMinor),
    addEvent: (id, version, status, slotStart, actorId, at) => void run('INSERT INTO appointment_events VALUES (?, ?, ?, ?, ?, ?)', id, version, status, slotStart, actorId, at),
    findAppointment: (id) => one<Appointment>(`${appointmentQuery} WHERE a.id = ?`, id),
    listAppointments: (actor: Actor) => all<Appointment>(`${appointmentQuery} WHERE a.patient_id = ? OR a.doctor_id = ? ORDER BY e.slot_start`, actor.id, actor.id),
    addNote: (appointmentId, n: Note) => void run('INSERT INTO consultation_notes VALUES (?, ?, ?, ?)', n.id, appointmentId, n.body, n.createdAt),
    listNotes: (appointmentId) => all<Note>('SELECT id, body, created_at AS createdAt FROM consultation_notes WHERE appointment_id = ? ORDER BY created_at', appointmentId),
  };
}
