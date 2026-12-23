import { randomUUID } from 'node:crypto';
import { canWriteNote, transition, type Action } from '../domain/appointment.ts';
import { DomainError, ensure } from '../domain/errors.ts';
import { formatMoney, parseMoney } from '../domain/money.ts';
import { isBookable, slotsInWindow } from '../domain/slots.ts';
import * as check from '../domain/validation.ts';
import type { Actor, Appointment, Doctor, Profile, Repository, Role, Security } from './ports.ts';

const MAX_FAILED_LOGINS = 5;

export type Input = Record<string, unknown>;

export function createServices(repo: Repository, security: Security, clock: () => Date = () => new Date()) {
  const require = (actor: Actor, role: Role) => ensure(actor.role === role, 'FORBIDDEN', `Requires the ${role} role`);

  const profileFrom = (input: Input): Profile => ({
    name: check.text(input.name, 'name'),
    dateOfBirth: check.dateOfBirth(input.dateOfBirth, clock()),
    medicalHistory: input.medicalHistory ? check.text(input.medicalHistory, 'medicalHistory', 4000) : '',
  });

  const createUser = (role: Role, input: Input) => {
    const email = check.email(input.email);
    const password = check.password(input.password);
    ensure(!repo.findUserByEmail(email), 'CONFLICT', 'That email is already registered');
    const user = { id: randomUUID(), role, email, passwordHash: security.hash(password) };
    repo.addUser(user);
    return user;
  };

  const doctor = (id: string): Doctor => {
    const found = repo.findDoctor(id);
    ensure(found, 'NOT_FOUND', 'Doctor not found');
    return found;
  };

  /** Appointments of other people are reported as missing, so their existence is not revealed. */
  const ownAppointment = (actor: Actor, id: string): Appointment => {
    const found = repo.findAppointment(id);
    ensure(found && (found.patientId === actor.id || found.doctorId === actor.id), 'NOT_FOUND', 'Appointment not found');
    return found;
  };

  const present = (a: Appointment) => ({ id: a.id, doctorId: a.doctorId, patientId: a.patientId, status: a.status, slotStart: a.slotStart, fee: formatMoney(a.feeMinor) });
  const presentDoctor = ({ feeMinor, ...d }: Doctor) => ({ ...d, fee: formatMoney(feeMinor) });

  const ensureBookable = (d: Doctor, slotStart: string) =>
    ensure(isBookable(slotStart, d, clock()), 'INVALID', 'That slot is not available in the next 14 days');

  const change = (actor: Actor, id: string, action: Action, newSlot?: string) => repo.transaction(() => {
    const current = ownAppointment(actor, id);
    const status = transition(current.status, action, current.slotStart, clock());
    const slotStart = newSlot ?? current.slotStart;
    if (action === 'RESCHEDULE') {
      ensureBookable(doctor(current.doctorId), slotStart);
      ensure(slotStart !== current.slotStart, 'CONFLICT', 'Choose a different slot');
      repo.releaseSlot(id);
      repo.reserveSlot(current.doctorId, slotStart, id);
    }
    if (action === 'CANCEL') repo.releaseSlot(id);
    repo.addEvent(id, current.version + 1, status, slotStart, actor.id, clock().toISOString());
    return present({ ...current, status, slotStart });
  });

  // Verified against when the email is unknown, so timing does not reveal which accounts exist.
  const decoyHash = security.hash(randomUUID());
  const failures = new Map<string, { count: number; until: number }>();

  return {
    seedAdmin(input: Input) {
      if (!repo.findUserByEmail(check.email(input.email))) createUser('ADMIN', input);
    },
    register(input: Input) {
      const profile = profileFrom(input);
      return repo.transaction(() => {
        const user = createUser('PATIENT', input);
        repo.addProfileVersion(user.id, profile, clock().toISOString());
        return { token: security.issue(user), role: user.role };
      });
    },
    login(input: Input) {
      const email = check.email(input.email);
      const password = check.password(input.password);
      const now = clock().getTime();
      const recent = failures.get(email);
      const count = recent && recent.until > now ? recent.count : 0;
      ensure(count < MAX_FAILED_LOGINS, 'THROTTLED', 'Too many failed attempts; try again in 15 minutes');
      const user = repo.findUserByEmail(email);
      const valid = security.verify(password, user?.passwordHash ?? decoyHash);
      if (!user || !valid) {
        failures.set(email, { count: count + 1, until: now + 15 * 60_000 });
        throw new DomainError('UNAUTHENTICATED', 'Wrong email or password');
      }
      failures.delete(email);
      return { token: security.issue(user), role: user.role };
    },
    authenticate(token: string): Actor {
      const actor = security.read(token);
      ensure(actor, 'UNAUTHENTICATED', 'Sign in required');
      return actor;
    },
    getProfile(actor: Actor) {
      require(actor, 'PATIENT');
      return repo.currentProfile(actor.id);
    },
    updateProfile(actor: Actor, input: Input) {
      require(actor, 'PATIENT');
      // An omitted medical history keeps the current one; send "" to clear it.
      const profile = profileFrom({ medicalHistory: repo.currentProfile(actor.id)?.medicalHistory, ...input });
      repo.addProfileVersion(actor.id, profile, clock().toISOString());
      return profile;
    },
    onboardDoctor(actor: Actor, input: Input) {
      require(actor, 'ADMIN');
      const details = {
        name: check.text(input.name, 'name'),
        specialty: check.text(input.specialty, 'specialty', 80),
        feeMinor: parseMoney(input.fee),
        ...check.workingHours(input.startHour, input.endHour),
      };
      return repo.transaction(() => {
        const user = createUser('DOCTOR', input);
        repo.addDoctor({ id: user.id, ...details });
        return presentDoctor({ id: user.id, ...details });
      });
    },
    listDoctors(filter: { specialty?: string; name?: string }) {
      return repo.listDoctors(filter).map(presentDoctor);
    },
    availability(doctorId: string) {
      const taken = new Set(repo.takenSlots(doctorId));
      return slotsInWindow(doctor(doctorId), clock()).filter((slot) => !taken.has(slot));
    },
    book(actor: Actor, input: Input) {
      require(actor, 'PATIENT');
      const d = doctor(check.text(input.doctorId, 'doctorId'));
      const slotStart = check.text(input.slotStart, 'slotStart', 30);
      ensureBookable(d, slotStart);
      return repo.transaction(() => {
        const id = randomUUID();
        repo.addAppointment({ id, patientId: actor.id, doctorId: d.id, feeMinor: d.feeMinor });
        repo.reserveSlot(d.id, slotStart, id);
        repo.addEvent(id, 1, 'BOOKED', slotStart, actor.id, clock().toISOString());
        return present({ id, patientId: actor.id, doctorId: d.id, feeMinor: d.feeMinor, status: 'BOOKED', slotStart, version: 1 });
      });
    },
    listAppointments(actor: Actor) {
      return repo.listAppointments(actor).map(present);
    },
    cancel(actor: Actor, id: string) {
      require(actor, 'PATIENT');
      return change(actor, id, 'CANCEL');
    },
    reschedule(actor: Actor, id: string, input: Input) {
      require(actor, 'PATIENT');
      return change(actor, id, 'RESCHEDULE', check.text(input.slotStart, 'slotStart', 30));
    },
    complete(actor: Actor, id: string) {
      require(actor, 'DOCTOR');
      return change(actor, id, 'COMPLETE');
    },
    addNote(actor: Actor, id: string, input: Input) {
      require(actor, 'DOCTOR');
      const appointment = ownAppointment(actor, id);
      canWriteNote(appointment.status, appointment.doctorId, actor.id);
      const note = { id: randomUUID(), body: check.text(input.body, 'body', 4000), createdAt: clock().toISOString() };
      repo.addNote(id, note);
      return note;
    },
    listNotes(actor: Actor, id: string) {
      ownAppointment(actor, id);
      return repo.listNotes(id);
    },
  };
}

export type Services = ReturnType<typeof createServices>;
