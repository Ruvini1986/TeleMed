// Usage: node scripts/check-slot.ts <database> <doctorId> [slotStartISO]
import { isBookable, slotsInWindow } from '../src/domain/slots.ts';
import { openDatabase } from '../src/infrastructure/database.ts';
import { sqliteRepository } from '../src/infrastructure/repository.ts';

const [database, doctorId, slot] = process.argv.slice(2);
if (!database || !doctorId) throw new Error('Usage: check-slot.ts <database> <doctorId> [slotStartISO]');
const repo = sqliteRepository(openDatabase(database));
const doctor = repo.findDoctor(doctorId);
if (!doctor) throw new Error('Doctor not found');
const taken = new Set(repo.takenSlots(doctorId));
const now = new Date();
console.log(JSON.stringify(slot
  ? { slot, inWindow: isBookable(slot, doctor, now), reserved: taken.has(slot), available: isBookable(slot, doctor, now) && !taken.has(slot) }
  : { open: slotsInWindow(doctor, now).filter((s) => !taken.has(s)) }));
