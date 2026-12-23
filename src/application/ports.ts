import type { Status } from '../domain/appointment.ts';

export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN';
export interface Actor { id: string; role: Role }
export interface User extends Actor { email: string; passwordHash: string }
export interface Profile { name: string; dateOfBirth: string; medicalHistory: string }
export interface Doctor { id: string; name: string; specialty: string; feeMinor: number; startHour: number; endHour: number }
export interface Appointment { id: string; patientId: string; doctorId: string; feeMinor: number; status: Status; slotStart: string; version: number }
export interface Note { id: string; body: string; createdAt: string }

export interface Repository {
  transaction<T>(work: () => T): T;
  addUser(user: User): void;
  findUserByEmail(email: string): User | undefined;
  addProfileVersion(patientId: string, profile: Profile, at: string): void;
  currentProfile(patientId: string): Profile | undefined;
  addDoctor(doctor: Doctor): void;
  findDoctor(id: string): Doctor | undefined;
  listDoctors(filter: { specialty?: string; name?: string }): Doctor[];
  takenSlots(doctorId: string): string[];
  /** Must throw CONFLICT when the doctor's slot is already reserved. */
  reserveSlot(doctorId: string, slotStart: string, appointmentId: string): void;
  releaseSlot(appointmentId: string): void;
  addAppointment(a: { id: string; patientId: string; doctorId: string; feeMinor: number }): void;
  addEvent(appointmentId: string, version: number, status: Status, slotStart: string, actorId: string, at: string): void;
  findAppointment(id: string): Appointment | undefined;
  listAppointments(actor: Actor): Appointment[];
  addNote(appointmentId: string, note: Note): void;
  listNotes(appointmentId: string): Note[];
}

export interface Security {
  hash(password: string): string;
  verify(password: string, hash: string): boolean;
  issue(actor: Actor): string;
  read(token: string): Actor | undefined;
}
